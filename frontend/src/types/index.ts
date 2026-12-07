export type UserRole = 'CUSTOMER' | 'ADMIN' | 'BRANCH_MANAGER' | 'OPERATIONS_STAFF';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
}

export interface Branch {
  _id: string;
  code: string;
  name: string;
  city: string;
  state: string;
  address: string;
  operatingHours: string;
}

export interface Vehicle {
  _id: string;
  vehicleCode: string;
  registrationNumber: string;
  brand: string;
  modelName: string;
  manufacturingYear: number;
  categoryName: string;
  branchId: string | Branch;
  city: string;
  description: string;
  images: string[];
  fuelType: string;
  transmission: string;
  seatingCapacity: number;
  mileageKmpl: string;
  engineSpec: string;
  pricePerDay: number;
  pricePerHour: number;
  securityDeposit: number;
  odometerKm: number;
  fuelLevelPct: number;
  features: string[];
  status: string;
  avgRating: number;
  totalReviews: number;
}
