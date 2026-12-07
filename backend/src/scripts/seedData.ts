import bcrypt from 'bcryptjs';
import { AccountStatus, BookingStatus, PaymentStatus, UserRole, VehicleStatus } from '../constants/enums';
import {
  Admin,
  AuditLog,
  Booking,
  BookingHistory,
  Branch,
  BranchManager,
  BranchSettlement,
  Coupon,
  CustomerDocument,
  CustomerProfile,
  InsurancePlan,
  Invoice,
  MaintenanceRecord,
  MaintenanceRequest,
  Notification,
  Payment,
  PickupInspection,
  PlatformSettings,
  RentalAgreement,
  ReturnInspection,
  Review,
  Staff,
  SupportTicket,
  User,
  Vehicle,
  VehicleAvailability,
  VehicleCategory,
  VehicleImage,
} from '../models';

const BRANCH_CITIES = [
  ['Hyderabad', 'Telangana', 'HITEC City Hub', 17.4486, 78.3908],
  ['Vijayawada', 'Andhra Pradesh', 'MG Road Plaza Hub', 16.5062, 80.648],
  ['Bengaluru', 'Karnataka', 'Indiranagar 100ft Hub', 12.9716, 77.6412],
  ['Chennai', 'Tamil Nadu', 'OMR Tidel Park Hub', 12.9896, 80.2496],
  ['Mumbai', 'Maharashtra', 'BKC Executive Hub', 19.0653, 72.8681],
  ['Delhi', 'Delhi NCR', 'Aerocity Terminal Hub', 28.5503, 77.1209],
  ['Pune', 'Maharashtra', 'Koregaon Park Hub', 18.5362, 73.894],
  ['Visakhapatnam', 'Andhra Pradesh', 'Beach Road Hub', 17.7172, 83.3177],
  ['Kolkata', 'West Bengal', 'Salt Lake Sector V Hub', 22.5726, 88.4312],
  ['Kochi', 'Kerala', 'Infopark Kakkanad Hub', 10.0104, 76.3605],
] as const;

const CATEGORIES = [
  ['Hatchback', 'hatchback', 'Compact city hatchbacks for agile urban drives', 1.0],
  ['Sedan', 'sedan', 'Refined sedans ideal for business and highway cruising', 1.2],
  ['SUV', 'suv', 'Commanding SUVs built for family trips and terrain', 1.4],
  ['Luxury', 'luxury', 'Executive German luxury saloons and grand tourers', 2.4],
  ['Electric', 'electric', 'Zero-emission EV fleet with fast charging', 1.3],
  ['Sports', 'sports', 'High-output performance coupes and sport sedans', 2.8],
  ['Premium', 'premium', 'Top-trim flagship crossovers and MPVs', 1.7],
  ['Family', 'family', '7-seater spacious MPVs for group road trips', 1.5],
] as const;

const FLEET_MODELS = [
  ['Maruti', 'Swift ZXI', 'Hatchback', 'Petrol', 'Manual', 5, 1650, 220, 3000, 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800'],
  ['Hyundai', 'i20 Asta', 'Hatchback', 'Petrol', 'Automatic', 5, 1950, 260, 3500, 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800'],
  ['Honda', 'City ZX', 'Sedan', 'Petrol', 'Automatic', 5, 2650, 340, 5000, 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800'],
  ['Tata', 'Nexon XZ+', 'SUV', 'Diesel', 'Manual', 5, 2550, 320, 4500, 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800'],
  ['Hyundai', 'Creta SX', 'SUV', 'Diesel', 'Automatic', 5, 3200, 420, 5000, 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800'],
  ['Kia', 'Seltos GTX+', 'SUV', 'Petrol', 'Automatic', 5, 3350, 430, 5500, 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800'],
  ['Mahindra', 'XUV700 AX7', 'Premium', 'Diesel', 'Automatic', 7, 4250, 550, 7000, 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800'],
  ['Toyota', 'Innova Crysta', 'Family', 'Diesel', 'Automatic', 7, 4400, 580, 7000, 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=800'],
  ['Tata', 'Nexon EV Max', 'Electric', 'Electric', 'Automatic', 5, 2900, 390, 5000, 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800'],
  ['MG', 'ZS EV Exclusive', 'Electric', 'Electric', 'Automatic', 5, 3400, 440, 6000, 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800'],
  ['BMW', '3 Series 330i', 'Luxury', 'Petrol', 'Automatic', 5, 8500, 1100, 15000, 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800'],
  ['Mercedes-Benz', 'C-Class C220d', 'Sports', 'Diesel', 'Automatic', 5, 9200, 1200, 18000, 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800'],
] as const;

export async function runSeedIfEmpty(): Promise<boolean> {
  if ((await User.countDocuments()) > 0) return false;

  const [adminHash, mgrHash, staffHash, custHash] = await Promise.all([
    bcrypt.hash('Admin@123', 10),
    bcrypt.hash('Manager@123', 10),
    bcrypt.hash('Staff@123', 10),
    bcrypt.hash('Customer@123', 10),
  ]);

  // 1. Admin
  const admin = await User.create({
    fullName: 'Raghavendra Rao (Super Admin)',
    email: 'admin@drivehub.com',
    phone: '+91 98480 10001',
    passwordHash: adminHash,
    role: UserRole.ADMIN,
    status: AccountStatus.ACTIVE,
  });
  await Admin.create({ userId: admin._id, permissions: ['FLEET_ALL', 'FINANCE_ALL', 'KYC_ALL', 'BRANCHES_ALL'] });

  await PlatformSettings.insertMany([
    { key: 'platform.gst_percent', value: '18', description: 'GST applied on rental charges' },
    { key: 'platform.oneway_fee', value: '850', description: 'Standard inter-branch drop-off fee' },
    { key: 'platform.late_fee_per_hour', value: '350', description: 'Late return fee per hour' },
  ]);

  // 2. 10 Branches across Indian Cities
  const branches = [];
  for (let i = 0; i < BRANCH_CITIES.length; i++) {
    const b = BRANCH_CITIES[i];
    branches.push(
      await Branch.create({
        code: `DH-BR-${101 + i}`,
        name: `DRIVEHUB ${b[0]} - ${b[2]}`,
        city: b[0],
        state: b[1],
        address: `${14 + i * 5} Mobility Boulevard, ${b[2]}, ${b[0]}`,
        latitude: b[3],
        longitude: b[4],
        phone: `+91 40 3900 ${1100 + i}`,
      })
    );
  }

  // 3. 5 Branch Managers
  const managers = [];
  for (let i = 0; i < 5; i++) {
    const u = await User.create({
      fullName: i === 0 ? 'Srinivasulu Reddy (Branch Mgr)' : `Branch Manager ${i + 1}`,
      email: i === 0 ? 'manager@drivehub.com' : `manager${i + 1}@drivehub.demo`,
      phone: `+91 98490 2000${i + 1}`,
      passwordHash: mgrHash,
      role: UserRole.BRANCH_MANAGER,
    });
    await BranchManager.create({ userId: u._id, branchId: branches[i]._id, employeeCode: `DH-BM-00${i + 1}` });
    managers.push(u);
  }

  // 4. 10 Operations Staff
  const staffUsers = [];
  for (let i = 0; i < 10; i++) {
    const u = await User.create({
      fullName: i === 0 ? 'Mahesh Babu (Fleet Ops)' : `Operations Specialist ${i + 1}`,
      email: i === 0 ? 'staff@drivehub.com' : `staff${i + 1}@drivehub.demo`,
      phone: `+91 97010 300${String(i + 1).padStart(2, '0')}`,
      passwordHash: staffHash,
      role: UserRole.OPERATIONS_STAFF,
    });
    await Staff.create({ userId: u._id, branchId: branches[i === 0 ? 0 : i % branches.length]._id });
    staffUsers.push(u);
  }

  // 5. 50 Customers
  const customers = [];
  for (let i = 0; i < 50; i++) {
    const cityInfo = BRANCH_CITIES[i % BRANCH_CITIES.length];
    const cu = await User.create({
      fullName: i === 0 ? 'Keerthana Iyer' : `Customer ${i + 1}`,
      email: i === 0 ? 'customer@drivehub.com' : `customer${i + 1}@drivehub.demo`,
      phone: `+91 99120 400${String(i + 1).padStart(2, '0')}`,
      passwordHash: custHash,
      role: UserRole.CUSTOMER,
    });
    await CustomerProfile.create({
      userId: cu._id,
      city: cityInfo[0],
      address: `${22 + i} Lakeview Avenue, ${cityInfo[0]}`,
      drivingLicenseNo: `TS09-2026-00${1000 + i}`,
      licenseExpiryDate: new Date('2032-12-31'),
      kycStatus: 'VERIFIED',
    });
    if (i < 10) {
      await CustomerDocument.create({
        userId: cu._id,
        documentType: 'DRIVING_LICENCE',
        documentNumber: `DL-IND-${40000 + i}`,
        fileUrl: '/docs/sample-dl.pdf',
        verificationStatus: i === 0 ? 'APPROVED' : i % 3 === 0 ? 'PENDING' : 'APPROVED',
      });
    }
    customers.push(cu);
  }

  // 6. Vehicle Categories & Insurance Plans & Coupons
  const cats = [];
  for (const c of CATEGORIES) {
    cats.push(await VehicleCategory.create({ name: c[0], slug: c[1], description: c[2], baseMultiplier: c[3] }));
  }
  const plans = await InsurancePlan.insertMany([
    { code: 'BASIC', name: 'Basic Road Shield', dailyPrice: 199, coverageLimit: 100000, deductibleAmount: 5000, description: 'Third-party liability & emergency roadside assist' },
    { code: 'STANDARD', name: 'Standard Comprehensive Cover', dailyPrice: 399, coverageLimit: 400000, deductibleAmount: 1500, description: 'Includes collision damage waiver & theft cover' },
    { code: 'PLATINUM', name: 'Zero-Depreciation Platinum', dailyPrice: 699, coverageLimit: 1000000, deductibleAmount: 0, description: 'Zero excess deductible & glass/tyre coverage' },
  ]);
  await Coupon.insertMany([
    { code: 'DRIVE20', title: '20% Off First Self-Drive Booking', discountType: 'PERCENTAGE', discountValue: 20, minBookingAmount: 1500, maxDiscountAmount: 1200, validUntil: new Date(Date.now() + 180 * 86400 * 1000) },
    { code: 'WEEKEND500', title: 'Flat INR 500 Off 2+ Day Rentals', discountType: 'FIXED', discountValue: 500, minBookingAmount: 3000, maxDiscountAmount: 500, validUntil: new Date(Date.now() + 180 * 86400 * 1000) },
  ]);

  // 7. Seed 104 Realistic Indian Fleet Vehicles across 10 Branches
  const vehicles = [];
  const stateCodes = ['TS', 'AP', 'KA', 'TN', 'MH', 'DL', 'MH', 'AP', 'WB', 'KL'];
  for (let i = 0; i < 104; i++) {
    const tpl = FLEET_MODELS[i % FLEET_MODELS.length];
    const br = branches[i % branches.length];
    const cat = cats.find((c) => c.name === tpl[2]) || cats[0];
    const isMaint = i % 19 === 18;
    const isRented = !isMaint && i < 6;

    const v = await Vehicle.create({
      vehicleCode: `DH-V-${1001 + i}`,
      registrationNumber: `${stateCodes[i % stateCodes.length]}-09-DH-${2100 + i}`,
      brand: tpl[0],
      modelName: tpl[1],
      manufacturingYear: 2023 + (i % 3),
      categoryId: cat._id,
      categoryName: cat.name,
      branchId: br._id,
      city: br.city,
      description: `${tpl[0]} ${tpl[1]} (${tpl[3]} · ${tpl[4]}) stationed at ${br.name}. Regularly sanitized and multi-point checked.`,
      images: [tpl[9]],
      fuelType: tpl[3],
      transmission: tpl[4],
      seatingCapacity: tpl[5],
      pricePerDay: tpl[6],
      pricePerHour: tpl[7],
      securityDeposit: tpl[8],
      odometerKm: 8500 + i * 240,
      fuelLevelPct: 90,
      insuranceExpiry: new Date(Date.now() + 280 * 86400 * 1000),
      pucExpiry: new Date(Date.now() + 150 * 86400 * 1000),
      features: ['Apple CarPlay', 'GPS Telemetry', 'Reverse Camera', 'Dual Airbags', 'ABS'],
      status: isMaint ? VehicleStatus.UNDER_MAINTENANCE : isRented ? VehicleStatus.RENTED : VehicleStatus.AVAILABLE,
      avgRating: Number((4.5 + (i % 5) * 0.1).toFixed(1)),
      totalReviews: 10 + (i % 25),
    });
    vehicles.push(v);
    if (i < 24) {
      await VehicleImage.create({ vehicleId: v._id, url: tpl[9], caption: 'Front 3/4 View', isPrimary: true });
    }
    if (isMaint) {
      await MaintenanceRecord.create({
        vehicleId: v._id,
        branchId: br._id,
        serviceType: 'PERIODIC_SERVICE',
        description: '40-point engine diagnostics, brake pad check & oil change',
        costAmount: 4200,
      });
      await MaintenanceRequest.create({
        vehicleId: v._id,
        branchId: br._id,
        reportedBy: managers[0]._id,
        assignedStaffId: staffUsers[0]._id,
        taskType: 'OIL_CHANGE',
        priority: 'HIGH',
        description: 'Scheduled periodic service before next weekend rush',
        status: 'OPEN',
      });
    }
  }

  // 8. Seed 18 Realistic Bookings across lifecycle statuses + Payments + Agreements + Inspections + Settlements
  const sampleStatuses = [
    BookingStatus.COMPLETED,
    BookingStatus.COMPLETED,
    BookingStatus.ACTIVE_RENTAL,
    BookingStatus.CONFIRMED,
    BookingStatus.CANCELLED,
  ];
  for (let i = 0; i < 18; i++) {
    const cust = customers[i % customers.length];
    const veh = vehicles[i < 6 ? i : i + 10];
    const st = i === 0 ? BookingStatus.ACTIVE_RENTAL : i === 1 ? BookingStatus.CONFIRMED : sampleStatuses[i % sampleStatuses.length];
    const start = new Date(Date.now() + (i < 6 ? -2 : 3 + i) * 86400 * 1000);
    const end = new Date(start.getTime() + 2 * 86400 * 1000);
    const base = veh.pricePerDay * 2;
    const ins = plans[1].dailyPrice * 2;
    const tax = Math.round((base + ins) * 0.18);
    const tot = base + ins + tax + veh.securityDeposit;

    const bk = await Booking.create({
      bookingNumber: `DH-440${100 + i}`,
      customerId: cust._id,
      vehicleId: veh._id,
      pickupBranchId: veh.branchId,
      dropoffBranchId: veh.branchId,
      insurancePlanId: plans[1]._id,
      startDate: start,
      endDate: end,
      durationDays: 2,
      status: st,
      paymentStatus: st === BookingStatus.CANCELLED ? PaymentStatus.REFUNDED : PaymentStatus.PAID,
      pricingBreakdown: {
        baseRental: base,
        weekendSurcharge: 0,
        insuranceCharge: ins,
        extrasCharge: 0,
        oneWayFee: 0,
        taxAmount: tax,
        discountAmount: 0,
        securityDeposit: veh.securityDeposit,
        totalPayable: tot,
      },
      drivingLicenseSnapshot: `TS09-2026-00${1000 + i}`,
    });

    await BookingHistory.create({ bookingId: bk._id, toStatus: st, changedBy: cust._id, remarks: `Seeded stage ${st}` });
    await RentalAgreement.create({ bookingId: bk._id, agreementNumber: `AGR-SEED-${100 + i}`, customerName: cust.fullName, vehicleRegNo: veh.registrationNumber });
    await Payment.create({
      bookingId: bk._id,
      customerId: cust._id,
      provider: 'DRIVEHUB_SIMULATOR',
      providerOrderId: `dh_sim_seed_${i}`,
      providerPaymentId: `pay_sim_seed_${i}`,
      status: bk.paymentStatus,
      amount: tot,
      depositHeld: veh.securityDeposit,
      paidAt: new Date(),
    });
    await Invoice.create({
      invoiceNumber: `INV-SEED-${300 + i}`,
      bookingId: bk._id,
      customerId: cust._id,
      subtotal: base + ins,
      taxAmount: tax,
      totalAmount: tot,
    });

    if (st === BookingStatus.ACTIVE_RENTAL || st === BookingStatus.CONFIRMED) {
      await VehicleAvailability.create({ vehicleId: veh._id, bookingId: bk._id, startDate: start, endDate: end, blockType: 'BOOKED' });
    }
    if (st === BookingStatus.ACTIVE_RENTAL || st === BookingStatus.COMPLETED) {
      await PickupInspection.create({ bookingId: bk._id, vehicleId: veh._id, inspectedBy: managers[0]._id, odometerKm: veh.odometerKm - 120, fuelLevelPct: 95, exteriorCondition: 'Clean', interiorCondition: 'Fresh' });
    }
    if (st === BookingStatus.COMPLETED) {
      await ReturnInspection.create({ bookingId: bk._id, vehicleId: veh._id, inspectedBy: staffUsers[0]._id, finalOdometerKm: veh.odometerKm, finalFuelLevelPct: 90, exteriorCondition: 'No damage', interiorCondition: 'Clean' });
      const fee = Math.round(base * 0.15);
      await BranchSettlement.create({
        bookingId: bk._id,
        branchId: veh.branchId,
        grossAmount: base,
        platformFeeAmount: fee,
        netBranchRevenue: base - fee,
        referenceCode: `BRSTL-SEED-${200 + i}`,
      });
      await Review.create({ bookingId: bk._id, vehicleId: veh._id, customerId: cust._id, rating: 5, comment: 'Smooth acceleration, clean interior, zero-hassle pickup!' });
    }
  }

  // Seed Cleaning Task for Hyderabad Staff Dashboard
  await MaintenanceRequest.create({
    vehicleId: vehicles[6]._id,
    branchId: branches[0]._id,
    reportedBy: managers[0]._id,
    assignedStaffId: staffUsers[0]._id,
    taskType: 'CLEANING',
    priority: 'MEDIUM',
    description: 'Pre-handover sanitization & tyre pressure calibration',
    status: 'OPEN',
  });

  await SupportTicket.create({
    ticketNumber: 'DH-TKT-1001',
    customerId: customers[0]._id,
    category: 'Booking Extension',
    subject: 'Requesting late evening drop-off option',
    description: 'Checking availability to extend return by 4 hours on Sunday.',
  });
  await Notification.create({
    userId: customers[0]._id,
    title: 'Welcome to DRIVEHUB',
    message: 'Use coupon DRIVE20 for 20% off your first self-drive car rental!',
    type: 'PROMO',
  });
  await AuditLog.create({
    actorId: admin._id,
    actorEmail: admin.email,
    actorRole: UserRole.ADMIN,
    action: 'FLEET_SEEDED',
    entityType: 'System',
    details: 'Initialized 10 branches, 104 Indian vehicles, 50 customers, 5 branch managers, 10 staff & sample bookings',
  });

  return true;
}
