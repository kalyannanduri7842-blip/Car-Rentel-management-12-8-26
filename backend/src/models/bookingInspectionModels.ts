import mongoose, { Schema } from 'mongoose';
import { BookingStatus, PaymentStatus } from '../constants/enums';

export const InsurancePlan = mongoose.model(
  'InsurancePlan',
  new Schema(
    {
      code: { type: String, required: true, unique: true },
      name: { type: String, required: true },
      dailyPrice: { type: Number, required: true },
      coverageLimit: { type: Number, required: true },
      deductibleAmount: { type: Number, required: true },
      description: { type: String, required: true },
      isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
  )
);

export const Booking = mongoose.model(
  'Booking',
  new Schema(
    {
      bookingNumber: { type: String, required: true, unique: true, index: true },
      idempotencyKey: { type: String, sparse: true, unique: true },
      customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
      vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true, index: true },
      pickupBranchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
      dropoffBranchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
      insurancePlanId: { type: Schema.Types.ObjectId, ref: 'InsurancePlan' },
      startDate: { type: Date, required: true, index: true },
      endDate: { type: Date, required: true, index: true },
      actualReturnDate: { type: Date },
      durationDays: { type: Number, required: true },
      status: { type: String, enum: Object.values(BookingStatus), default: BookingStatus.PENDING_PAYMENT, index: true },
      paymentStatus: { type: String, enum: Object.values(PaymentStatus), default: PaymentStatus.PENDING },
      pricingBreakdown: {
        baseRental: { type: Number, required: true },
        weekendSurcharge: { type: Number, default: 0 },
        insuranceCharge: { type: Number, default: 0 },
        extrasCharge: { type: Number, default: 0 },
        oneWayFee: { type: Number, default: 0 },
        taxAmount: { type: Number, default: 0 },
        discountAmount: { type: Number, default: 0 },
        securityDeposit: { type: Number, default: 0 },
        lateReturnFee: { type: Number, default: 0 },
        damageFee: { type: Number, default: 0 },
        fuelFee: { type: Number, default: 0 },
        totalPayable: { type: Number, required: true },
      },
      optionalServices: [{ type: String }],
      couponCode: { type: String },
      drivingLicenseSnapshot: { type: String, required: true },
      cancellationReason: { type: String },
      extensionRequestedUntil: { type: Date },
    },
    { timestamps: true }
  )
);

export const BookingHistory = mongoose.model(
  'BookingHistory',
  new Schema(
    {
      bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
      fromStatus: { type: String },
      toStatus: { type: String, required: true },
      changedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      remarks: { type: String },
    },
    { timestamps: true }
  )
);

export const RentalAgreement = mongoose.model(
  'RentalAgreement',
  new Schema(
    {
      bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
      agreementNumber: { type: String, required: true, unique: true },
      customerName: { type: String, required: true },
      vehicleRegNo: { type: String, required: true },
      termsVersion: { type: String, default: 'DRIVEHUB-TERMS-2026.1' },
      acceptedByCustomer: { type: Boolean, default: true },
      signedAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
  )
);

export const PickupInspection = mongoose.model(
  'PickupInspection',
  new Schema(
    {
      bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
      vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true },
      inspectedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      odometerKm: { type: Number, required: true },
      fuelLevelPct: { type: Number, required: true },
      exteriorCondition: { type: String, required: true },
      interiorCondition: { type: String, required: true },
      licenseVerified: { type: Boolean, default: true },
      photos: [{ type: String }],
      notes: { type: String },
    },
    { timestamps: true }
  )
);

export const ReturnInspection = mongoose.model(
  'ReturnInspection',
  new Schema(
    {
      bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
      vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true },
      inspectedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      finalOdometerKm: { type: Number, required: true },
      finalFuelLevelPct: { type: Number, required: true },
      exteriorCondition: { type: String, required: true },
      interiorCondition: { type: String, required: true },
      damageReported: { type: Boolean, default: false },
      damageDescription: { type: String },
      damageCharge: { type: Number, default: 0 },
      lateReturnCharge: { type: Number, default: 0 },
      fuelCharge: { type: Number, default: 0 },
      photos: [{ type: String }],
    },
    { timestamps: true }
  )
);
