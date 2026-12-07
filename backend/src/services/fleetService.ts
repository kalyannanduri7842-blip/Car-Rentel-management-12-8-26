import { cacheService } from '../config/redis';
import { UserRole, VehicleStatus } from '../constants/enums';
import {
  Branch,
  CustomerProfile,
  InsurancePlan,
  MaintenanceRecord,
  Review,
  Vehicle,
  VehicleAvailability,
  VehicleCategory,
  VehicleImage,
} from '../models';
import { ForbiddenError, NotFoundError } from '../utils/errors';

export async function listReferenceData() {
  const cached = await cacheService.get('drivehub:refs');
  if (cached) return cached;
  const [branches, categories, insurancePlans] = await Promise.all([
    Branch.find({ isActive: true, approvalStatus: 'APPROVED' }).sort({ city: 1 }).lean(),
    VehicleCategory.find().sort({ name: 1 }).lean(),
    InsurancePlan.find({ isActive: true }).sort({ dailyPrice: 1 }).lean(),
  ]);
  const payload = { branches, categories, insurancePlans };
  await cacheService.set('drivehub:refs', payload, 180);
  return payload;
}

export async function searchVehicles(query: {
  q?: string;
  city?: string;
  branchId?: string;
  category?: string;
  transmission?: string;
  fuelType?: string;
  brand?: string;
  minSeats?: number;
  maxPrice?: number;
  minRating?: number;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  page?: number;
  limit?: number;
  includeMaintenance?: boolean;
}) {
  const page = Math.max(0, Number(query.page || 0));
  const limit = Math.min(60, Math.max(1, Number(query.limit || 24)));
  const filter: Record<string, unknown> = { approvalStatus: 'APPROVED' };

  if (!query.includeMaintenance) {
    filter.status = { $nin: [VehicleStatus.UNDER_MAINTENANCE, VehicleStatus.INACTIVE] };
  }
  if (query.city) filter.city = new RegExp(query.city, 'i');
  if (query.branchId) filter.branchId = query.branchId;
  if (query.category) filter.categoryName = new RegExp(query.category, 'i');
  if (query.transmission) filter.transmission = query.transmission;
  if (query.fuelType) filter.fuelType = query.fuelType;
  if (query.brand) filter.brand = new RegExp(query.brand, 'i');
  if (query.minSeats) filter.seatingCapacity = { $gte: Number(query.minSeats) };
  if (query.maxPrice) filter.pricePerDay = { $lte: Number(query.maxPrice) };
  if (query.minRating) filter.avgRating = { $gte: Number(query.minRating) };
  if (query.q) {
    const rx = new RegExp(query.q, 'i');
    filter.$or = [{ brand: rx }, { modelName: rx }, { city: rx }, { categoryName: rx }];
  }

  // Filter out vehicles having overlapping date blocks if start/end dates provided
  if (query.startDate && query.endDate) {
    const start = new Date(query.startDate);
    const end = new Date(query.endDate);
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())) {
      const busyIds = await VehicleAvailability.distinct('vehicleId', {
        isActive: true,
        startDate: { $lt: end },
        endDate: { $gt: start },
      });
      if (busyIds.length > 0) filter._id = { $nin: busyIds };
    }
  }

  let sort: Record<string, 1 | -1> = { avgRating: -1, totalReviews: -1 };
  if (query.sortBy === 'priceAsc') sort = { pricePerDay: 1 };
  if (query.sortBy === 'priceDesc') sort = { pricePerDay: -1 };
  if (query.sortBy === 'newest') sort = { createdAt: -1 };

  const [items, total] = await Promise.all([
    Vehicle.find(filter).populate('branchId', 'name city address operatingHours').sort(sort).skip(page * limit).limit(limit).lean(),
    Vehicle.countDocuments(filter),
  ]);
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function getVehicleDetails(vehicleId: string) {
  const vehicle = await Vehicle.findById(vehicleId).populate('branchId', 'name city address phone operatingHours').lean();
  if (!vehicle) throw new NotFoundError('Vehicle not found');
  const [images, reviews, upcomingBlocks, maintenance] = await Promise.all([
    VehicleImage.find({ vehicleId }).lean(),
    Review.find({ vehicleId }).populate('customerId', 'fullName').sort({ createdAt: -1 }).limit(10).lean(),
    VehicleAvailability.find({ vehicleId, isActive: true, endDate: { $gte: new Date() } }).sort({ startDate: 1 }).lean(),
    MaintenanceRecord.find({ vehicleId }).sort({ serviceDate: -1 }).limit(5).lean(),
  ]);
  return { vehicle, images, reviews, upcomingBlocks, maintenance };
}

export async function toggleSavedVehicle(userId: string, vehicleId: string) {
  let cp = await CustomerProfile.findOne({ userId });
  if (!cp) cp = await CustomerProfile.create({ userId });
  const exists = cp.savedVehicleIds.some((id) => String(id) === vehicleId);
  if (exists) {
    cp.savedVehicleIds = cp.savedVehicleIds.filter((id) => String(id) !== vehicleId);
  } else {
    cp.savedVehicleIds.push(vehicleId as unknown as typeof cp.savedVehicleIds[0]);
  }
  await cp.save();
  return { saved: !exists };
}

export async function upsertVehicle(actorRole: UserRole, actorBranchId: string | undefined, vehicleId: string | null, input: Record<string, unknown>) {
  if (actorRole === UserRole.BRANCH_MANAGER && actorBranchId && String(input.branchId) !== actorBranchId) {
    throw new ForbiddenError('Branch managers can only manage vehicles in their assigned branch');
  }
  const branch = await Branch.findById(input.branchId);
  const cat = await VehicleCategory.findById(input.categoryId);
  if (!branch || !cat) throw new NotFoundError('Branch or vehicle category not found');

  if (vehicleId) {
    const v = await Vehicle.findById(vehicleId);
    if (!v) throw new NotFoundError('Vehicle not found');
    if (actorRole === UserRole.BRANCH_MANAGER && actorBranchId && String(v.branchId) !== actorBranchId) {
      throw new ForbiddenError('Branch access denied');
    }
    Object.assign(v, input, { city: branch.city, categoryName: cat.name });
    return v.save();
  }

  return Vehicle.create({
    ...input,
    vehicleCode: `DH-VEH-${Date.now().toString().slice(-6)}`,
    city: branch.city,
    categoryName: cat.name,
    insuranceExpiry: new Date(Date.now() + 300 * 86400 * 1000),
    pucExpiry: new Date(Date.now() + 180 * 86400 * 1000),
    images: ['https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800'],
    features: ['GPS Navigation', 'Apple CarPlay', 'Dual Airbags', 'ABS'],
  });
}
