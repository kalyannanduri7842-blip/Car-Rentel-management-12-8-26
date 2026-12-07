import mongoose, { Document, Schema } from 'mongoose';
import { AccountStatus, UserRole } from '../constants/enums';

export interface IUser extends Document {
  fullName: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: UserRole;
  status: AccountStatus;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  profilePicture?: string;
  refreshTokens: string[];
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  lastLoginAt?: Date;
}

const userSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: Object.values(UserRole), default: UserRole.CUSTOMER, index: true },
    status: { type: String, enum: Object.values(AccountStatus), default: AccountStatus.ACTIVE, index: true },
    emailVerified: { type: Boolean, default: true },
    twoFactorEnabled: { type: Boolean, default: false },
    profilePicture: { type: String },
    refreshTokens: [{ type: String }],
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);
export const User = mongoose.model<IUser>('User', userSchema);

export interface ICustomerProfile extends Document {
  userId: mongoose.Types.ObjectId;
  city: string;
  address: string;
  drivingLicenseNo?: string;
  licenseExpiryDate?: Date;
  kycStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  totalBookings: number;
  totalSpent: number;
  savedVehicleIds: mongoose.Types.ObjectId[];
}

const customerProfileSchema = new Schema<ICustomerProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    city: { type: String, default: 'Hyderabad' },
    address: { type: String, default: '' },
    drivingLicenseNo: { type: String },
    licenseExpiryDate: { type: Date },
    kycStatus: { type: String, enum: ['PENDING', 'VERIFIED', 'REJECTED'], default: 'VERIFIED' },
    totalBookings: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 },
    savedVehicleIds: [{ type: Schema.Types.ObjectId, ref: 'Vehicle' }],
  },
  { timestamps: true }
);
export const CustomerProfile = mongoose.model<ICustomerProfile>('CustomerProfile', customerProfileSchema);

export const Admin = mongoose.model(
  'Admin',
  new Schema(
    {
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
      department: { type: String, default: 'Fleet & Trust Operations' },
      permissions: [{ type: String }],
    },
    { timestamps: true }
  )
);

export const Branch = mongoose.model(
  'Branch',
  new Schema(
    {
      code: { type: String, required: true, unique: true },
      name: { type: String, required: true },
      city: { type: String, required: true, index: true },
      state: { type: String, required: true },
      address: { type: String, required: true },
      latitude: { type: Number, required: true },
      longitude: { type: Number, required: true },
      phone: { type: String, required: true },
      operatingHours: { type: String, default: '06:00 - 23:00' },
      approvalStatus: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'APPROVED' },
      isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
  )
);

export const BranchManager = mongoose.model(
  'BranchManager',
  new Schema(
    {
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
      branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
      employeeCode: { type: String, required: true, unique: true },
    },
    { timestamps: true }
  )
);

export const Staff = mongoose.model(
  'Staff',
  new Schema(
    {
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
      branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
      roleTitle: { type: String, default: 'Fleet Inspection Specialist' },
      shift: { type: String, default: 'MORNING' },
      activeTasksCount: { type: Number, default: 0 },
    },
    { timestamps: true }
  )
);

export const CustomerDocument = mongoose.model(
  'CustomerDocument',
  new Schema(
    {
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
      documentType: { type: String, enum: ['DRIVING_LICENCE', 'IDENTITY_PROOF', 'ADDRESS_PROOF'], required: true },
      documentNumber: { type: String, required: true },
      expiryDate: { type: Date },
      fileUrl: { type: String, required: true },
      verificationStatus: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
      rejectionReason: { type: String },
      verifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    },
    { timestamps: true }
  )
);
