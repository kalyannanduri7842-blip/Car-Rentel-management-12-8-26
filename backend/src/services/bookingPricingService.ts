import { BookingStatus, PaymentStatus, UserRole, VehicleStatus } from '../constants/enums';
import { razorpayGateway } from '../integrations/razorpayService';
import {
  Booking,
  BookingHistory,
  Coupon,
  CouponUsage,
  CustomerProfile,
  InsurancePlan,
  Payment,
  RentalAgreement,
  User,
  Vehicle,
  VehicleAvailability,
} from '../models';
import { emitSocket } from '../sockets/socketManager';
import { assertValidBookingTransition } from '../utils/bookingStateMachine';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../utils/errors';
import { notifyUser, recordAudit } from './notificationAuditService';

const OPTIONAL_SERVICE_RATES: Record<string, number> = {
  GPS_NAV: 250,
  CHILD_SEAT: 350,
  EXTRA_DRIVER: 500,
  CHAUFFEUR: 1400,
};

export async function calculateRentalQuote(input: {
  vehicleId: string;
  pickupBranchId: string;
  dropoffBranchId: string;
  startDate: string;
  endDate: string;
  insurancePlanId?: string;
  optionalServices?: string[];
  couponCode?: string;
}) {
  const start = new Date(input.startDate);
  const end = new Date(input.endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new BadRequestError('Invalid pickup or return date format');
  }
  if (start.getTime() < Date.now() - 10 * 60 * 1000) {
    throw new BadRequestError('Pickup date cannot be in the past');
  }
  if (end <= start) {
    throw new BadRequestError('Return date must be strictly after pickup date');
  }

  const vehicle = await Vehicle.findById(input.vehicleId);
  if (!vehicle) throw new NotFoundError('Vehicle not found');
  if (vehicle.status === VehicleStatus.UNDER_MAINTENANCE || vehicle.status === VehicleStatus.INACTIVE) {
    throw new BadRequestError('Vehicle is currently under maintenance and unavailable for rental');
  }

  const hours = Math.max(4, Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600)));
  const durationDays = Math.max(1, Math.ceil(hours / 24));
  const baseRental = hours < 24 ? hours * vehicle.pricePerHour : durationDays * vehicle.pricePerDay;

  const isWeekend = start.getDay() === 0 || start.getDay() === 6;
  const weekendSurcharge = isWeekend ? Math.round(baseRental * 0.1) : 0;

  let insuranceCharge = 0;
  if (input.insurancePlanId) {
    const plan = await InsurancePlan.findById(input.insurancePlanId);
    if (plan) insuranceCharge = plan.dailyPrice * durationDays;
  }

  const extrasCharge = (input.optionalServices || []).reduce(
    (sum, s) => sum + (OPTIONAL_SERVICE_RATES[s] || 0) * durationDays,
    0
  );
  const oneWayFee = input.pickupBranchId !== input.dropoffBranchId ? 850 : 0;

  const subtotalBeforeDiscount = baseRental + weekendSurcharge + insuranceCharge + extrasCharge + oneWayFee;
  let discountAmount = 0;
  if (input.couponCode) {
    const coupon = await Coupon.findOne({ code: input.couponCode.toUpperCase().trim(), isActive: true });
    if (!coupon || coupon.validUntil < new Date() || coupon.usedCount >= coupon.usageLimit) {
      throw new BadRequestError('Coupon code is invalid or expired');
    }
    if (subtotalBeforeDiscount < coupon.minBookingAmount) {
      throw new BadRequestError(`Minimum booking INR ${coupon.minBookingAmount} required for ${coupon.code}`);
    }
    const raw = coupon.discountType === 'FIXED' ? coupon.discountValue : (subtotalBeforeDiscount * coupon.discountValue) / 100;
    discountAmount = Math.round(Math.min(raw, coupon.maxDiscountAmount));
  }

  const taxable = Math.max(0, subtotalBeforeDiscount - discountAmount);
  const taxAmount = Math.round(taxable * 0.18);
  const securityDeposit = vehicle.securityDeposit;
  const totalPayable = taxable + taxAmount + securityDeposit;

  return {
    durationDays,
    hours,
    pricingBreakdown: {
      baseRental,
      weekendSurcharge,
      insuranceCharge,
      extrasCharge,
      oneWayFee,
      discountAmount,
      taxAmount,
      securityDeposit,
      lateReturnFee: 0,
      damageFee: 0,
      fuelFee: 0,
      totalPayable,
    },
  };
}

export async function createBooking(
  customerId: string,
  input: {
    vehicleId: string;
    pickupBranchId: string;
    dropoffBranchId: string;
    startDate: string;
    endDate: string;
    insurancePlanId?: string;
    optionalServices?: string[];
    couponCode?: string;
    drivingLicenseSnapshot?: string;
    idempotencyKey?: string;
  }
) {
  if (input.idempotencyKey) {
    const dup = await Booking.findOne({ idempotencyKey: input.idempotencyKey });
    if (dup) {
      const payment = await Payment.findOne({ bookingId: dup._id });
      return { booking: dup, payment };
    }
  }

  const start = new Date(input.startDate);
  const end = new Date(input.endDate);
  const overlap = await VehicleAvailability.findOne({
    vehicleId: input.vehicleId,
    isActive: true,
    startDate: { $lt: end },
    endDate: { $gt: start },
  });
  if (overlap) {
    throw new ConflictError('Vehicle is already booked or blocked during the selected dates');
  }

  const quote = await calculateRentalQuote(input);
  const [customer, custProfile, vehicle] = await Promise.all([
    User.findById(customerId),
    CustomerProfile.findOne({ userId: customerId }),
    Vehicle.findById(input.vehicleId),
  ]);
  if (!customer || !vehicle) throw new NotFoundError('Customer or vehicle missing');

  const booking = await Booking.create({
    bookingNumber: `DH-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`,
    idempotencyKey: input.idempotencyKey,
    customerId,
    vehicleId: vehicle._id,
    pickupBranchId: input.pickupBranchId,
    dropoffBranchId: input.dropoffBranchId,
    insurancePlanId: input.insurancePlanId || undefined,
    startDate: start,
    endDate: end,
    durationDays: quote.durationDays,
    status: BookingStatus.PENDING_PAYMENT,
    paymentStatus: PaymentStatus.PENDING,
    pricingBreakdown: quote.pricingBreakdown,
    optionalServices: input.optionalServices || [],
    couponCode: input.couponCode?.toUpperCase(),
    drivingLicenseSnapshot: input.drivingLicenseSnapshot || custProfile?.drivingLicenseNo || 'DL-VERIFIED-ON-FILE',
  });

  await VehicleAvailability.create({
    vehicleId: vehicle._id,
    bookingId: booking._id,
    startDate: start,
    endDate: end,
    blockType: 'BOOKED',
    isActive: true,
  });

  await BookingHistory.create({
    bookingId: booking._id,
    toStatus: BookingStatus.PENDING_PAYMENT,
    changedBy: customerId,
    remarks: 'Schedule locked and rental booking created',
  });

  await RentalAgreement.create({
    bookingId: booking._id,
    agreementNumber: `AGR-${Date.now().toString().slice(-7)}`,
    customerName: customer.fullName,
    vehicleRegNo: vehicle.registrationNumber,
  });

  if (input.couponCode) {
    const coupon = await Coupon.findOne({ code: input.couponCode.toUpperCase().trim() });
    if (coupon) {
      coupon.usedCount += 1;
      await coupon.save();
      await CouponUsage.create({
        couponId: coupon._id,
        userId: customerId,
        bookingId: booking._id,
        discountApplied: quote.pricingBreakdown.discountAmount,
      });
    }
  }

  const gw = await razorpayGateway.createOrder(booking.bookingNumber, quote.pricingBreakdown.totalPayable);
  const payment = await Payment.create({
    bookingId: booking._id,
    customerId,
    provider: gw.provider,
    providerOrderId: gw.providerOrderId,
    amount: quote.pricingBreakdown.totalPayable,
    depositHeld: quote.pricingBreakdown.securityDeposit,
    isSimulated: gw.isSimulated,
    transactions: [{ ref: `INIT-${Date.now()}`, event: 'CREATED', status: 'PENDING', amount: quote.pricingBreakdown.totalPayable, message: `Gateway ${gw.provider}`, at: new Date() }],
  });

  await notifyUser({
    userId: customerId,
    title: 'Booking Created',
    message: `Booking ${booking.bookingNumber} created cleanly. Complete payment to confirm vehicle.`,
    type: 'BOOKING_CREATED',
    referenceId: String(booking._id),
  });
  await recordAudit({ actorId: customerId, actorRole: UserRole.CUSTOMER, action: 'BOOKING_CREATED', entityType: 'Booking', entityId: String(booking._id), details: `${booking.bookingNumber}` });

  return { booking, payment };
}

export async function extendBooking(customerId: string, bookingId: string, newEndDateStr: string) {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new NotFoundError('Booking not found');
  if (String(booking.customerId) !== customerId) throw new ForbiddenError('Not your booking');

  const newEnd = new Date(newEndDateStr);
  if (newEnd <= booking.endDate) throw new BadRequestError('Extension date must be later than current return date');

  const conflict = await VehicleAvailability.findOne({
    vehicleId: booking.vehicleId,
    bookingId: { $ne: booking._id },
    isActive: true,
    startDate: { $lt: newEnd },
    endDate: { $gt: booking.endDate },
  });
  if (conflict) throw new ConflictError('Vehicle has another reservation during the requested extension window');

  const extraDays = Math.max(1, Math.ceil((newEnd.getTime() - booking.endDate.getTime()) / (86400 * 1000)));
  const vehicle = await Vehicle.findById(booking.vehicleId);
  const extraCost = (vehicle?.pricePerDay || 2500) * extraDays;

  booking.endDate = newEnd;
  booking.durationDays += extraDays;
  const pb = booking.pricingBreakdown!;
  pb.baseRental += extraCost;
  pb.totalPayable += extraCost;
  booking.status = BookingStatus.ACTIVE_RENTAL;
  await booking.save();

  await VehicleAvailability.findOneAndUpdate({ bookingId: booking._id }, { endDate: newEnd });
  await BookingHistory.create({ bookingId: booking._id, toStatus: 'EXTENDED', changedBy: customerId, remarks: `Extended +${extraDays} days` });
  emitSocket(`booking:${bookingId}`, 'booking:updated', booking);
  return booking;
}

export async function cancelBooking(actorId: string, role: UserRole, bookingId: string, reason: string) {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new NotFoundError('Booking not found');
  if (role === UserRole.CUSTOMER && String(booking.customerId) !== actorId) {
    throw new ForbiddenError('Not your booking');
  }
  assertValidBookingTransition(booking.status, BookingStatus.CANCELLED);

  const prev = booking.status;
  booking.status = BookingStatus.CANCELLED;
  booking.cancellationReason = reason;
  await booking.save();

  await VehicleAvailability.updateMany({ bookingId: booking._id }, { isActive: false });
  await Vehicle.findByIdAndUpdate(booking.vehicleId, { status: VehicleStatus.AVAILABLE });
  await BookingHistory.create({ bookingId: booking._id, fromStatus: prev, toStatus: BookingStatus.CANCELLED, changedBy: actorId, remarks: reason });
  emitSocket(`booking:${bookingId}`, 'booking:updated', booking);
  return booking;
}
