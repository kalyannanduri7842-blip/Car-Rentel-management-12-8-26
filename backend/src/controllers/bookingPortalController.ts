import { NextFunction, Request, Response } from 'express';
import { BookingStatus, UserRole, VehicleStatus } from '../constants/enums';
import { razorpayGateway } from '../integrations/razorpayService';
import {
  Booking,
  Branch,
  Coupon,
  CustomerDocument,
  Invoice,
  MaintenanceRecord,
  MaintenanceRequest,
  Payment,
  PickupInspection,
  RentalAgreement,
  ReturnInspection,
  User,
  Vehicle,
  VehicleAvailability,
} from '../models';
import * as adminService from '../services/adminService';
import * as bookingService from '../services/bookingPricingService';
import * as payInspectService from '../services/paymentInspectionService';
import { ForbiddenError, NotFoundError } from '../utils/errors';

export async function quoteRental(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await bookingService.calculateRentalQuote(req.body);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function createBooking(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await bookingService.createBooking(req.user!.id, req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function listBookings(req: Request, res: Response, next: NextFunction) {
  try {
    const filter: Record<string, unknown> = {};
    if (req.user!.role === UserRole.CUSTOMER) filter.customerId = req.user!.id;
    else if (req.user!.role === UserRole.BRANCH_MANAGER && req.user!.branchId) {
      filter.$or = [{ pickupBranchId: req.user!.branchId }, { dropoffBranchId: req.user!.branchId }];
    }
    const data = await Booking.find(filter)
      .populate('vehicleId', 'brand modelName registrationNumber categoryName images pricePerDay')
      .populate('pickupBranchId', 'name city address')
      .populate('dropoffBranchId', 'name city address')
      .populate('customerId', 'fullName email phone')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getBookingDetail(req: Request, res: Response, next: NextFunction) {
  try {
    const b = await Booking.findById(String(req.params.id))
      .populate('vehicleId')
      .populate('pickupBranchId')
      .populate('dropoffBranchId')
      .populate('customerId', 'fullName email phone')
      .lean();
    if (!b) throw new NotFoundError('Booking not found');
    if (req.user!.role === UserRole.CUSTOMER && String((b.customerId as { _id?: unknown })._id || b.customerId) !== req.user!.id) {
      throw new ForbiddenError('Access denied');
    }
    if (
      req.user!.role === UserRole.BRANCH_MANAGER &&
      req.user!.branchId &&
      String((b.pickupBranchId as { _id?: unknown })._id || b.pickupBranchId) !== req.user!.branchId &&
      String((b.dropoffBranchId as { _id?: unknown })._id || b.dropoffBranchId) !== req.user!.branchId
    ) {
      throw new ForbiddenError('Branch managers can only view their assigned branch bookings');
    }
    const [payment, agreement, pickup, returnInsp, invoice] = await Promise.all([
      Payment.findOne({ bookingId: b._id }).lean(),
      RentalAgreement.findOne({ bookingId: b._id }).lean(),
      PickupInspection.findOne({ bookingId: b._id }).lean(),
      ReturnInspection.findOne({ bookingId: b._id }).lean(),
      Invoice.findOne({ bookingId: b._id }).lean(),
    ]);
    res.json({ success: true, data: { booking: b, payment, agreement, pickup, returnInsp, invoice } });
  } catch (err) {
    next(err);
  }
}

export async function extendBooking(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await bookingService.extendBooking(req.user!.id, String(req.params.id), req.body.newEndDate);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function cancelBooking(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await bookingService.cancelBooking(req.user!.id, req.user!.role, String(req.params.id), req.body.reason || 'Customer cancellation');
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function verifyPayment(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await payInspectService.verifyPayment(req.user!.id, req.body);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function paymentWebhook(req: Request, res: Response, next: NextFunction) {
  try {
    const sig = req.headers['x-razorpay-signature'] as string | undefined;
    if (sig && !razorpayGateway.verifyWebhook(JSON.stringify(req.body), sig)) {
      throw new ForbiddenError('Invalid webhook signature');
    }
    const bookingId = req.body?.payload?.payment?.entity?.notes?.bookingId;
    if (bookingId) await Payment.findOneAndUpdate({ bookingId }, { webhookVerified: true });
    res.json({ success: true, received: true });
  } catch (err) {
    next(err);
  }
}

export async function refundBooking(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await payInspectService.processRefund(req.user!.id, req.user!.role, String(req.params.bookingId), req.body.reason || 'Booking refund', req.body.amount);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

// Branch Manager Portal
export async function branchDashboard(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = req.user!.branchId;
    const branch = branchId ? await Branch.findById(branchId).lean() : await Branch.findOne().lean();
    const filterBranch = branch ? String(branch._id) : undefined;
    const [vehicles, bookings, tasks] = await Promise.all([
      Vehicle.find(filterBranch ? { branchId: filterBranch } : {}).sort({ status: 1 }).lean(),
      Booking.find(filterBranch ? { $or: [{ pickupBranchId: filterBranch }, { dropoffBranchId: filterBranch }] } : {})
        .populate('vehicleId', 'brand modelName registrationNumber')
        .populate('customerId', 'fullName phone')
        .sort({ createdAt: -1 })
        .limit(35)
        .lean(),
      MaintenanceRequest.find(filterBranch ? { branchId: filterBranch } : {}).populate('vehicleId', 'brand modelName registrationNumber').sort({ createdAt: -1 }).lean(),
    ]);
    res.json({
      success: true,
      data: {
        branch,
        kpis: {
          totalVehicles: vehicles.length,
          availableVehicles: vehicles.filter((v) => v.status === VehicleStatus.AVAILABLE).length,
          activeRentals: bookings.filter((b) => b.status === BookingStatus.ACTIVE_RENTAL).length,
          upcomingPickups: bookings.filter((b) => b.status === BookingStatus.CONFIRMED || b.status === BookingStatus.READY_FOR_PICKUP).length,
          maintenanceCount: vehicles.filter((v) => v.status === VehicleStatus.UNDER_MAINTENANCE).length,
        },
        vehicles,
        bookings,
        tasks,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function recordPickup(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await payInspectService.recordPickupHandover(req.user!.id, req.user!.role, req.user!.branchId, String(req.params.bookingId), req.body);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function recordReturn(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await payInspectService.recordReturnInspection(req.user!.id, req.user!.role, req.user!.branchId, String(req.params.bookingId), req.body);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

// Operations Staff Portal
export async function staffDashboard(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await adminService.getStaffTasksForBranch(req.user!.branchId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function completeStaffTask(req: Request, res: Response, next: NextFunction) {
  try {
    const task = await MaintenanceRequest.findById(String(req.params.taskId));
    if (!task) throw new NotFoundError('Task not found');
    if (req.user!.role === UserRole.OPERATIONS_STAFF && req.user!.branchId && String(task.branchId) !== req.user!.branchId) {
      throw new ForbiddenError('Staff can only execute tasks in their assigned branch');
    }
    task.status = req.body.status || 'COMPLETED';
    task.assignedStaffId = req.user!.id as unknown as typeof task.assignedStaffId;
    if (task.status === 'COMPLETED') {
      task.completedAt = new Date();
      await Vehicle.findByIdAndUpdate(task.vehicleId, {
        status: VehicleStatus.AVAILABLE,
        cleaningStatus: 'CLEAN',
        ...(req.body.odometerKm ? { odometerKm: Number(req.body.odometerKm) } : {}),
        ...(req.body.fuelLevelPct ? { fuelLevelPct: Number(req.body.fuelLevelPct) } : {}),
      });
      await MaintenanceRecord.create({
        vehicleId: task.vehicleId,
        branchId: task.branchId,
        serviceType: task.taskType,
        description: task.description,
        costAmount: Number(req.body.costAmount || 850),
      });
    }
    await task.save();
    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
}

export async function scheduleVehicleMaintenance(req: Request, res: Response, next: NextFunction) {
  try {
    const vehicle = await Vehicle.findById(String(req.params.vehicleId));
    if (!vehicle) throw new NotFoundError('Vehicle not found');
    if (req.user!.role === UserRole.BRANCH_MANAGER && req.user!.branchId && String(vehicle.branchId) !== req.user!.branchId) {
      throw new ForbiddenError('Branch managers can only update vehicles in their branch');
    }
    vehicle.status = VehicleStatus.UNDER_MAINTENANCE;
    await vehicle.save();
    const task = await MaintenanceRequest.create({
      vehicleId: vehicle._id,
      branchId: vehicle.branchId,
      reportedBy: req.user!.id,
      taskType: req.body.taskType || 'OIL_CHANGE',
      priority: req.body.priority || 'HIGH',
      description: req.body.description || 'Scheduled service bay check',
    });
    await VehicleAvailability.create({
      vehicleId: vehicle._id,
      startDate: new Date(),
      endDate: new Date(Date.now() + 2 * 86400 * 1000),
      blockType: 'MAINTENANCE',
    });
    res.status(201).json({ success: true, data: { vehicle, task } });
  } catch (err) {
    next(err);
  }
}

// Admin Portal
export async function adminAnalytics(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json({ success: true, data: await adminService.getAdminAnalytics() });
  } catch (err) {
    next(err);
  }
}

export async function adminFinance(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json({ success: true, data: await adminService.getAdminFinance() });
  } catch (err) {
    next(err);
  }
}

export async function adminUsers(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json({ success: true, data: await User.find().select('-passwordHash -refreshTokens').sort({ createdAt: -1 }).limit(80).lean() });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateUserStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const u = await User.findByIdAndUpdate(String(req.params.id), { status: req.body.status }, { new: true }).select('-passwordHash');
    res.json({ success: true, data: u });
  } catch (err) {
    next(err);
  }
}

export async function adminVerifyDoc(req: Request, res: Response, next: NextFunction) {
  try {
    const doc = await CustomerDocument.findByIdAndUpdate(
      String(req.params.id),
      { verificationStatus: req.body.status, verifiedBy: req.user!.id },
      { new: true }
    );
    res.json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
}

export async function adminCreateBranch(req: Request, res: Response, next: NextFunction) {
  try {
    const b = await Branch.create({ ...req.body, code: `DH-BR-${Date.now().toString().slice(-4)}` });
    res.status(201).json({ success: true, data: b });
  } catch (err) {
    next(err);
  }
}

export async function adminCreateCoupon(req: Request, res: Response, next: NextFunction) {
  try {
    const c = await Coupon.create({ ...req.body, validUntil: new Date(Date.now() + 90 * 86400 * 1000) });
    res.status(201).json({ success: true, data: c });
  } catch (err) {
    next(err);
  }
}
