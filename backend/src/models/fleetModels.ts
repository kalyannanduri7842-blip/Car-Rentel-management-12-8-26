import mongoose, { Schema } from 'mongoose';
import { VehicleStatus } from '../constants/enums';

export const VehicleCategory = mongoose.model(
  'VehicleCategory',
  new Schema(
    {
      name: { type: String, required: true, unique: true },
      slug: { type: String, required: true, unique: true },
      description: { type: String, default: '' },
      baseMultiplier: { type: Number, default: 1.0 },
    },
    { timestamps: true }
  )
);

const vehicleSchema = new Schema(
  {
    vehicleCode: { type: String, required: true, unique: true },
    registrationNumber: { type: String, required: true, unique: true },
    brand: { type: String, required: true, index: true },
    modelName: { type: String, required: true },
    manufacturingYear: { type: Number, required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'VehicleCategory', required: true, index: true },
    categoryName: { type: String, required: true, index: true },
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    city: { type: String, required: true, index: true },
    description: { type: String, default: '' },
    images: [{ type: String }],
    fuelType: { type: String, enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'], required: true, index: true },
    transmission: { type: String, enum: ['Manual', 'Automatic'], required: true, index: true },
    seatingCapacity: { type: Number, required: true, index: true },
    mileageKmpl: { type: String, default: '18 km/l' },
    engineSpec: { type: String, default: '1.5L Turbo' },
    pricePerDay: { type: Number, required: true, index: true },
    pricePerHour: { type: Number, required: true },
    securityDeposit: { type: Number, required: true },
    odometerKm: { type: Number, default: 14500 },
    fuelLevelPct: { type: Number, default: 95 },
    conditionNotes: { type: String, default: 'Clean executive condition' },
    cleaningStatus: { type: String, enum: ['CLEAN', 'CLEANING_REQUIRED', 'IN_PROGRESS'], default: 'CLEAN' },
    insuranceExpiry: { type: Date, required: true },
    pucExpiry: { type: Date, required: true },
    features: [{ type: String }],
    status: { type: String, enum: Object.values(VehicleStatus), default: VehicleStatus.AVAILABLE, index: true },
    approvalStatus: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'APPROVED' },
    avgRating: { type: Number, default: 4.7 },
    totalReviews: { type: Number, default: 12 },
  },
  { timestamps: true }
);
vehicleSchema.index({ brand: 'text', modelName: 'text', city: 'text', categoryName: 'text' });
export const Vehicle = mongoose.model('Vehicle', vehicleSchema);

export const VehicleImage = mongoose.model(
  'VehicleImage',
  new Schema(
    {
      vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true, index: true },
      url: { type: String, required: true },
      caption: { type: String, default: 'Exterior' },
      isPrimary: { type: Boolean, default: false },
    },
    { timestamps: true }
  )
);

export const VehicleAvailability = mongoose.model(
  'VehicleAvailability',
  new Schema(
    {
      vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true, index: true },
      bookingId: { type: Schema.Types.ObjectId, ref: 'Booking' },
      startDate: { type: Date, required: true, index: true },
      endDate: { type: Date, required: true, index: true },
      blockType: { type: String, enum: ['BOOKED', 'MAINTENANCE', 'TRANSFER'], default: 'BOOKED' },
      isActive: { type: Boolean, default: true, index: true },
    },
    { timestamps: true }
  )
);

export const MaintenanceRecord = mongoose.model(
  'MaintenanceRecord',
  new Schema(
    {
      vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true, index: true },
      branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
      serviceType: { type: String, required: true },
      description: { type: String, required: true },
      costAmount: { type: Number, default: 0 },
      serviceDate: { type: Date, default: Date.now },
      nextServiceDueKm: { type: Number, default: 25000 },
      status: { type: String, enum: ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED'], default: 'COMPLETED' },
    },
    { timestamps: true }
  )
);

export const MaintenanceRequest = mongoose.model(
  'MaintenanceRequest',
  new Schema(
    {
      vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true, index: true },
      branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
      reportedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      assignedStaffId: { type: Schema.Types.ObjectId, ref: 'User' },
      taskType: { type: String, enum: ['CLEANING', 'INSPECTION', 'OIL_CHANGE', 'TYRE_CHECK', 'DAMAGE_REPAIR'], required: true },
      priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
      description: { type: String, required: true },
      status: { type: String, enum: ['OPEN', 'IN_PROGRESS', 'COMPLETED'], default: 'OPEN', index: true },
      inspectionImageUrl: { type: String },
      completedAt: { type: Date },
    },
    { timestamps: true }
  )
);

export const VehicleTransfer = mongoose.model(
  'VehicleTransfer',
  new Schema(
    {
      vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true },
      fromBranchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
      toBranchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
      requestedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      status: { type: String, enum: ['REQUESTED', 'IN_TRANSIT', 'COMPLETED'], default: 'REQUESTED' },
    },
    { timestamps: true }
  )
);
