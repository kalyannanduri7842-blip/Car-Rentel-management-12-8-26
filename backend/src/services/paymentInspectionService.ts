import crypto from 'crypto';
import { BookingStatus, PaymentStatus, UserRole, VehicleStatus } from '../constants/enums';
import { razorpayGateway } from '../integrations/razorpayService';
import {
  Booking,
  BookingHistory,
  BranchSettlement,
  CustomerProfile,
  Invoice,
  MaintenanceRequest,
  Payment,
  PickupInspection,
  Refund,
  ReturnInspection,
  Vehicle,
  VehicleAvailability,
} from '../models';
import { emitSocket } from '../sockets/socketManager';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../utils/errors';
import { notifyUser, recordAudit } from './notificationAuditService';

export async function verifyPayment(
  userId: string,
  input: { paymentId: string; providerPaymentId?: string; signature?: string; simulateFailure?: boolean }
) {
  const payment = await Payment.findById(input.paymentId);
  if (!payment) throw new NotFoundError('Payment record not found');
  if (String(payment.customerId) !== userId) throw new ForbiddenError('Unauthorized payment access');
  if (payment.status === PaymentStatus.PAID) throw new ConflictError('Duplicate payment verification prevented');

  const booking = await Booking.findById(payment.bookingId);
  if (!booking) throw new NotFoundError('Booking not found');

  const payId = input.providerPaymentId || `pay_sim_${crypto.randomBytes(6).toString('hex')}`;
  const sig = input.signature || `sig_sim_${crypto.randomBytes(8).toString('hex')}`;
  const ok = razorpayGateway.verifySignature(payment.providerOrderId, payId, sig, Boolean(input.simulateFailure));

  if (ok) {
    payment.status = PaymentStatus.PAID;
    payment.providerPaymentId = payId;
    payment.signature = sig;
    payment.paidAt = new Date();
    payment.transactions.push({ ref: payId, event: 'CAPTURED', status: 'PAID', amount: payment.amount, message: 'Verified rental payment', at: new Date() });

    booking.paymentStatus = PaymentStatus.PAID;
    booking.status = BookingStatus.CONFIRMED;
    await Vehicle.findByIdAndUpdate(booking.vehicleId, { status: VehicleStatus.BOOKED });

    const pb = booking.pricingBreakdown!;
    await CustomerProfile.findOneAndUpdate(
      { userId: booking.customerId },
      { $inc: { totalBookings: 1, totalSpent: pb.totalPayable } },
      { upsert: true }
    );

    if (!(await Invoice.findOne({ bookingId: booking._id }))) {
      await Invoice.create({
        invoiceNumber: `INV-${Date.now().toString().slice(-7)}`,
        bookingId: booking._id,
        customerId: booking.customerId,
        subtotal: pb.baseRental + pb.insuranceCharge + pb.extrasCharge,
        taxAmount: pb.taxAmount,
        discountAmount: pb.discountAmount,
        totalAmount: pb.totalPayable,
      });
    }

    await BookingHistory.create({ bookingId: booking._id, fromStatus: BookingStatus.PENDING_PAYMENT, toStatus: BookingStatus.CONFIRMED, changedBy: userId, remarks: 'Payment confirmed' });
    await notifyUser({ userId: String(booking.customerId), title: 'Booking Confirmed', message: `Booking ${booking.bookingNumber} confirmed cleanly.`, type: 'BOOKING_CONFIRMED', referenceId: String(booking._id) });
  } else {
    payment.status = PaymentStatus.FAILED;
    booking.paymentStatus = PaymentStatus.FAILED;
    payment.transactions.push({ ref: payId, event: 'FAILED', status: 'FAILED', amount: payment.amount, message: 'Simulated payment failure', at: new Date() });
  }

  await payment.save();
  await booking.save();
  emitSocket(`booking:${String(booking._id)}`, 'booking:updated', booking);
  return { payment, booking };
}

export async function processRefund(actorId: string, role: UserRole, bookingId: string, reason: string, amountOverride?: number) {
  if (role !== UserRole.ADMIN && role !== UserRole.BRANCH_MANAGER) {
    throw new ForbiddenError('Only Admin or Branch Manager may authorize refunds');
  }
  const payment = await Payment.findOne({ bookingId });
  if (!payment) throw new NotFoundError('Payment record not found');
  if (payment.status === PaymentStatus.REFUNDED) throw new ConflictError('Refund already processed');

  const booking = await Booking.findById(bookingId);
  if (!booking) throw new NotFoundError('Booking not found');

  const refundAmt = amountOverride && amountOverride < payment.amount ? amountOverride : payment.amount;
  const isPartial = refundAmt < payment.amount;

  const refund = await Refund.create({
    bookingId: booking._id,
    paymentId: payment._id,
    requestedBy: booking.customerId,
    approvedBy: actorId,
    amount: refundAmt,
    isPartial,
    reason,
    status: 'PROCESSED',
    refundRef: `RFND-${crypto.randomBytes(5).toString('hex').toUpperCase()}`,
    processedAt: new Date(),
  });

  payment.status = isPartial ? PaymentStatus.PARTIALLY_REFUNDED : PaymentStatus.REFUNDED;
  await payment.save();

  booking.paymentStatus = payment.status;
  booking.status = BookingStatus.REFUNDED;
  await booking.save();

  await notifyUser({ userId: String(booking.customerId), title: 'Refund Processed', message: `INR ${refundAmt} refunded for ${booking.bookingNumber}`, type: 'REFUND_PROCESSED', referenceId: String(booking._id) });
  await recordAudit({ actorId, actorRole: role, action: 'REFUND_PROCESSED', entityType: 'Refund', entityId: String(refund._id), details: `INR ${refundAmt}: ${reason}` });
  return refund;
}

export async function recordPickupHandover(
  actorId: string,
  role: UserRole,
  actorBranchId: string | undefined,
  bookingId: string,
  input: { odometerKm: number; fuelLevelPct: number; exteriorCondition: string; interiorCondition: string; licenseVerified: boolean; notes?: string }
) {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new NotFoundError('Booking not found');
  if (role === UserRole.BRANCH_MANAGER && actorBranchId && String(booking.pickupBranchId) !== actorBranchId) {
    throw new ForbiddenError('Branch managers can only execute pickups at their own branch');
  }
  if (![BookingStatus.CONFIRMED, BookingStatus.READY_FOR_PICKUP].includes(booking.status)) {
    throw new BadRequestError(`Booking cannot start pickup from status ${booking.status}`);
  }
  if (booking.paymentStatus !== PaymentStatus.PAID) {
    throw new BadRequestError('Payment must be completed prior to vehicle handover');
  }

  const inspection = await PickupInspection.create({
    bookingId: booking._id,
    vehicleId: booking.vehicleId,
    inspectedBy: actorId,
    ...input,
  });

  booking.status = BookingStatus.ACTIVE_RENTAL;
  await booking.save();
  await Vehicle.findByIdAndUpdate(booking.vehicleId, {
    status: VehicleStatus.RENTED,
    odometerKm: input.odometerKm,
    fuelLevelPct: input.fuelLevelPct,
  });
  await BookingHistory.create({ bookingId: booking._id, fromStatus: BookingStatus.CONFIRMED, toStatus: BookingStatus.ACTIVE_RENTAL, changedBy: actorId, remarks: 'Vehicle handed over cleanly' });
  await notifyUser({ userId: String(booking.customerId), title: 'Rental Active', message: `Vehicle handed over for ${booking.bookingNumber}. Safe driving!`, type: 'PICKUP_COMPLETED', referenceId: String(booking._id) });
  emitSocket(`booking:${bookingId}`, 'booking:updated', booking);
  return { booking, inspection };
}

export async function recordReturnInspection(
  actorId: string,
  role: UserRole,
  actorBranchId: string | undefined,
  bookingId: string,
  input: { finalOdometerKm: number; finalFuelLevelPct: number; exteriorCondition: string; interiorCondition: string; damageReported: boolean; damageDescription?: string; damageCharge: number; lateReturnCharge: number; fuelCharge: number }
) {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new NotFoundError('Booking not found');
  if (role === UserRole.BRANCH_MANAGER && actorBranchId && String(booking.dropoffBranchId) !== actorBranchId && String(booking.pickupBranchId) !== actorBranchId) {
    throw new ForbiddenError('Branch managers can only inspect returns for their branch');
  }
  if (![BookingStatus.ACTIVE_RENTAL, BookingStatus.RETURN_PENDING, BookingStatus.UNDER_INSPECTION].includes(booking.status)) {
    throw new BadRequestError(`Cannot record return from status ${booking.status}`);
  }

  const returnInsp = await ReturnInspection.create({
    bookingId: booking._id,
    vehicleId: booking.vehicleId,
    inspectedBy: actorId,
    ...input,
  });

  const extraTotal = (input.damageCharge || 0) + (input.lateReturnCharge || 0) + (input.fuelCharge || 0);
  booking.actualReturnDate = new Date();
  const pb = booking.pricingBreakdown!;
  pb.lateReturnFee = input.lateReturnCharge || 0;
  pb.damageFee = input.damageCharge || 0;
  pb.fuelFee = input.fuelCharge || 0;
  pb.totalPayable += extraTotal;
  booking.status = BookingStatus.COMPLETED;
  await booking.save();

  await VehicleAvailability.updateMany({ bookingId: booking._id }, { isActive: false });
  await Vehicle.findByIdAndUpdate(booking.vehicleId, {
    branchId: booking.dropoffBranchId,
    status: input.damageReported ? VehicleStatus.UNDER_MAINTENANCE : VehicleStatus.AVAILABLE,
    odometerKm: input.finalOdometerKm,
    fuelLevelPct: input.finalFuelLevelPct,
    cleaningStatus: 'CLEANING_REQUIRED',
  });

  if (input.damageReported) {
    await MaintenanceRequest.create({
      vehicleId: booking.vehicleId,
      branchId: booking.dropoffBranchId,
      reportedBy: actorId,
      taskType: 'DAMAGE_REPAIR',
      priority: 'HIGH',
      description: input.damageDescription || 'Return damage reported during inspection',
    });
  } else {
    await MaintenanceRequest.create({
      vehicleId: booking.vehicleId,
      branchId: booking.dropoffBranchId,
      reportedBy: actorId,
      taskType: 'CLEANING',
      priority: 'MEDIUM',
      description: 'Post-rental cabin sanitization & turnaround wash',
    });
  }

  if (!(await BranchSettlement.findOne({ bookingId: booking._id }))) {
    const gross = pb.baseRental + extraTotal;
    const fee = Math.round(gross * 0.15);
    await BranchSettlement.create({
      bookingId: booking._id,
      branchId: booking.pickupBranchId,
      grossAmount: gross,
      platformFeePct: 15,
      platformFeeAmount: fee,
      netBranchRevenue: gross - fee,
      referenceCode: `BRSTL-${Date.now().toString().slice(-7)}`,
    });
  }

  await BookingHistory.create({ bookingId: booking._id, fromStatus: BookingStatus.ACTIVE_RENTAL, toStatus: BookingStatus.COMPLETED, changedBy: actorId, remarks: 'Return inspection & settlement finished' });
  await notifyUser({ userId: String(booking.customerId), title: 'Rental Completed', message: `Thank you for returning ${booking.bookingNumber}. Invoice updated cleanly.`, type: 'RENTAL_COMPLETED', referenceId: String(booking._id) });
  emitSocket(`booking:${bookingId}`, 'booking:updated', booking);
  return { booking, returnInspection: returnInsp };
}
