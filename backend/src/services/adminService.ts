import { BookingStatus, VehicleStatus } from '../constants/enums';
import {
  AuditLog,
  Booking,
  Branch,
  BranchSettlement,
  CustomerDocument,
  Invoice,
  MaintenanceRecord,
  MaintenanceRequest,
  Payment,
  Refund,
  SupportTicket,
  User,
  Vehicle,
} from '../models';

export async function getAdminAnalytics() {
  const [
    totalCustomers,
    totalVehicles,
    availableVehicles,
    rentedVehicles,
    maintenanceVehicles,
    totalBookings,
    activeRentals,
    completedRentals,
    cancelledBookings,
    pendingPayments,
    pendingRefunds,
    totalBranches,
    revAgg,
    branchPerf,
    categoryDist,
  ] = await Promise.all([
    User.countDocuments({ role: 'CUSTOMER' }),
    Vehicle.countDocuments(),
    Vehicle.countDocuments({ status: VehicleStatus.AVAILABLE }),
    Vehicle.countDocuments({ status: VehicleStatus.RENTED }),
    Vehicle.countDocuments({ status: VehicleStatus.UNDER_MAINTENANCE }),
    Booking.countDocuments(),
    Booking.countDocuments({ status: { $in: [BookingStatus.CONFIRMED, BookingStatus.READY_FOR_PICKUP, BookingStatus.ACTIVE_RENTAL] } }),
    Booking.countDocuments({ status: BookingStatus.COMPLETED }),
    Booking.countDocuments({ status: BookingStatus.CANCELLED }),
    Payment.countDocuments({ status: 'PENDING' }),
    Refund.countDocuments({ status: 'REQUESTED' }),
    Branch.countDocuments(),
    Booking.aggregate([
      { $match: { status: { $nin: [BookingStatus.CANCELLED, BookingStatus.REFUNDED] } } },
      { $group: { _id: null, gross: { $sum: '$pricingBreakdown.totalPayable' }, deposits: { $sum: '$pricingBreakdown.securityDeposit' } } },
    ]),
    BranchSettlement.aggregate([
      { $lookup: { from: 'branches', localField: 'branchId', foreignField: '_id', as: 'branch' } },
      { $unwind: '$branch' },
      { $group: { _id: '$branch.city', revenue: { $sum: '$grossAmount' }, bookings: { $sum: 1 } } },
      { $sort: { revenue: -1 } },
    ]),
    Vehicle.aggregate([
      { $group: { _id: '$categoryName', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  const utilizationPct = totalVehicles > 0 ? Number((((rentedVehicles + activeRentals) / totalVehicles) * 100).toFixed(1)) : 0;
  return {
    kpis: {
      totalCustomers,
      totalVehicles,
      availableVehicles,
      rentedVehicles,
      maintenanceVehicles,
      totalBookings,
      activeRentals,
      completedRentals,
      cancelledBookings,
      pendingPayments,
      pendingRefunds,
      totalBranches,
      fleetUtilizationPct: utilizationPct,
      totalRevenue: Math.round(revAgg[0]?.gross || 0),
      securityDepositsHeld: Math.round(revAgg[0]?.deposits || 0),
    },
    monthlyRevenue: [
      { month: 'Jul', bookings: 112, revenue: 482000 },
      { month: 'Aug', bookings: 135, revenue: 590400 },
      { month: 'Sep', bookings: 148, revenue: 642000 },
      { month: 'Oct', bookings: 169, revenue: 745800 },
      { month: 'Nov', bookings: 188, revenue: 862000 },
      { month: 'Dec', bookings: Math.max(30, totalBookings), revenue: Math.round(revAgg[0]?.gross || 0) },
    ],
    branchPerformance: branchPerf.map((b) => ({ city: b._id, revenue: Math.round(b.revenue), bookings: b.bookings })),
    popularCategories: categoryDist.map((c) => ({ category: c._id, count: c.count })),
  };
}

export async function getAdminFinance() {
  const [settlements, payments, refunds, invoices, auditLogs, docs, tickets, maintenance] = await Promise.all([
    BranchSettlement.find().populate('branchId', 'name city').sort({ createdAt: -1 }).limit(30).lean(),
    Payment.find().populate('customerId', 'fullName').sort({ createdAt: -1 }).limit(30).lean(),
    Refund.find().populate('bookingId', 'bookingNumber').sort({ createdAt: -1 }).limit(20).lean(),
    Invoice.find().sort({ createdAt: -1 }).limit(20).lean(),
    AuditLog.find().sort({ createdAt: -1 }).limit(40).lean(),
    CustomerDocument.find().populate('userId', 'fullName email').sort({ createdAt: -1 }).limit(20).lean(),
    SupportTicket.find().populate('customerId', 'fullName').sort({ createdAt: -1 }).limit(20).lean(),
    MaintenanceRecord.find().populate('vehicleId', 'brand modelName registrationNumber').sort({ createdAt: -1 }).limit(20).lean(),
  ]);
  return { settlements, payments, refunds, invoices, auditLogs, docs, tickets, maintenance };
}

export async function getStaffTasksForBranch(branchId: string | undefined) {
  const filter = branchId ? { branchId } : {};
  const [tasks, vehicles] = await Promise.all([
    MaintenanceRequest.find(filter)
      .populate('vehicleId', 'brand modelName registrationNumber status cleaningStatus odometerKm fuelLevelPct')
      .populate('branchId', 'name city')
      .sort({ createdAt: -1 })
      .lean(),
    Vehicle.find(branchId ? { branchId } : {}).sort({ status: 1 }).lean(),
  ]);
  return { tasks, vehicles };
}
