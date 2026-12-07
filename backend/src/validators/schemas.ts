import { z } from 'zod';
import { UserRole, VehicleStatus } from '../constants/enums';

export const registerSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(6),
  city: z.string().optional(),
  drivingLicenseNo: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const quoteOrBookingSchema = z.object({
  vehicleId: z.string().min(1),
  pickupBranchId: z.string().min(1),
  dropoffBranchId: z.string().min(1),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  insurancePlanId: z.string().optional(),
  optionalServices: z.array(z.string()).default([]),
  couponCode: z.string().optional(),
  drivingLicenseSnapshot: z.string().optional(),
  idempotencyKey: z.string().optional(),
});

export const pickupInspectionSchema = z.object({
  odometerKm: z.number().min(0),
  fuelLevelPct: z.number().min(0).max(100),
  exteriorCondition: z.string().min(2),
  interiorCondition: z.string().min(2),
  licenseVerified: z.boolean().default(true),
  notes: z.string().optional(),
});

export const returnInspectionSchema = z.object({
  finalOdometerKm: z.number().min(0),
  finalFuelLevelPct: z.number().min(0).max(100),
  exteriorCondition: z.string().min(2),
  interiorCondition: z.string().min(2),
  damageReported: z.boolean().default(false),
  damageDescription: z.string().optional(),
  damageCharge: z.number().min(0).default(0),
  lateReturnCharge: z.number().min(0).default(0),
  fuelCharge: z.number().min(0).default(0),
});

export const vehicleCreateSchema = z.object({
  registrationNumber: z.string().min(4),
  brand: z.string().min(2),
  modelName: z.string().min(1),
  manufacturingYear: z.number().int().min(2015).max(2027),
  categoryId: z.string().min(1),
  branchId: z.string().min(1),
  fuelType: z.enum(['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG']),
  transmission: z.enum(['Manual', 'Automatic']),
  seatingCapacity: z.number().int().min(2).max(12),
  pricePerDay: z.number().positive(),
  pricePerHour: z.number().positive(),
  securityDeposit: z.number().min(0),
  status: z.nativeEnum(VehicleStatus).optional(),
  roleHint: z.nativeEnum(UserRole).optional(),
});
