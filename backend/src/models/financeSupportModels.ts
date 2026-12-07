import mongoose, { Schema } from 'mongoose';
import { PaymentStatus } from '../constants/enums';

export const Payment = mongoose.model(
  'Payment',
  new Schema(
    {
      bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
      customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
      provider: { type: String, enum: ['RAZORPAY_TEST', 'DRIVEHUB_SIMULATOR'], required: true },
      providerOrderId: { type: String, required: true },
      providerPaymentId: { type: String },
      signature: { type: String },
      webhookVerified: { type: Boolean, default: false },
      status: { type: String, enum: Object.values(PaymentStatus), default: PaymentStatus.PENDING, index: true },
      amount: { type: Number, required: true },
      depositHeld: { type: Number, default: 0 },
      isSimulated: { type: Boolean, default: true },
      transactions: [{ ref: String, event: String, status: String, amount: Number, message: String, at: { type: Date, default: Date.now } }],
      paidAt: { type: Date },
    },
    { timestamps: true }
  )
);

export const Refund = mongoose.model(
  'Refund',
  new Schema(
    {
      bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
      paymentId: { type: Schema.Types.ObjectId, ref: 'Payment', required: true },
      requestedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      amount: { type: Number, required: true },
      isPartial: { type: Boolean, default: false },
      reason: { type: String, required: true },
      status: { type: String, enum: ['REQUESTED', 'PROCESSED', 'REJECTED'], default: 'REQUESTED', index: true },
      refundRef: { type: String, unique: true },
      processedAt: { type: Date },
    },
    { timestamps: true }
  )
);

export const Invoice = mongoose.model(
  'Invoice',
  new Schema(
    {
      invoiceNumber: { type: String, required: true, unique: true },
      bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
      customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      subtotal: { type: Number, required: true },
      taxAmount: { type: Number, required: true },
      extraCharges: { type: Number, default: 0 },
      discountAmount: { type: Number, default: 0 },
      totalAmount: { type: Number, required: true },
      issuedAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
  )
);

export const BranchSettlement = mongoose.model(
  'BranchSettlement',
  new Schema(
    {
      bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
      branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
      grossAmount: { type: Number, required: true },
      platformFeePct: { type: Number, default: 15 },
      platformFeeAmount: { type: Number, required: true },
      netBranchRevenue: { type: Number, required: true },
      status: { type: String, enum: ['PENDING', 'SETTLED'], default: 'SETTLED' },
      referenceCode: { type: String, required: true, unique: true },
    },
    { timestamps: true }
  )
);

export const Coupon = mongoose.model(
  'Coupon',
  new Schema(
    {
      code: { type: String, required: true, unique: true, uppercase: true, trim: true },
      title: { type: String, required: true },
      discountType: { type: String, enum: ['PERCENTAGE', 'FIXED'], default: 'PERCENTAGE' },
      discountValue: { type: Number, required: true },
      minBookingAmount: { type: Number, default: 1000 },
      maxDiscountAmount: { type: Number, default: 1000 },
      validUntil: { type: Date, required: true },
      usageLimit: { type: Number, default: 500 },
      usedCount: { type: Number, default: 0 },
      isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
  )
);

export const CouponUsage = mongoose.model(
  'CouponUsage',
  new Schema(
    {
      couponId: { type: Schema.Types.ObjectId, ref: 'Coupon', required: true },
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
      discountApplied: { type: Number, required: true },
    },
    { timestamps: true }
  )
);

export const Review = mongoose.model(
  'Review',
  new Schema(
    {
      bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
      vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true, index: true },
      customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      rating: { type: Number, required: true, min: 1, max: 5 },
      comment: { type: String, default: '' },
    },
    { timestamps: true }
  )
);

export const Notification = mongoose.model(
  'Notification',
  new Schema(
    {
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
      title: { type: String, required: true },
      message: { type: String, required: true },
      type: { type: String, required: true },
      referenceId: { type: String },
      isRead: { type: Boolean, default: false, index: true },
    },
    { timestamps: true }
  )
);

export const SupportTicket = mongoose.model(
  'SupportTicket',
  new Schema(
    {
      ticketNumber: { type: String, required: true, unique: true },
      customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
      bookingId: { type: Schema.Types.ObjectId, ref: 'Booking' },
      category: { type: String, required: true },
      subject: { type: String, required: true },
      description: { type: String, required: true },
      status: { type: String, enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'], default: 'OPEN', index: true },
      resolutionSummary: { type: String },
    },
    { timestamps: true }
  )
);

export const AuditLog = mongoose.model(
  'AuditLog',
  new Schema(
    {
      actorId: { type: Schema.Types.ObjectId, ref: 'User' },
      actorEmail: { type: String },
      actorRole: { type: String },
      action: { type: String, required: true, index: true },
      entityType: { type: String, required: true },
      entityId: { type: String },
      details: { type: String },
    },
    { timestamps: true }
  )
);

export const PlatformSettings = mongoose.model(
  'PlatformSettings',
  new Schema(
    {
      key: { type: String, required: true, unique: true },
      value: { type: String, required: true },
      description: { type: String },
    },
    { timestamps: true }
  )
);
