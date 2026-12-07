import { Router } from 'express';
import { getDatabaseMode } from '../config/database';
import { cacheService } from '../config/redis';
import { UserRole } from '../constants/enums';
import * as afCtrl from '../controllers/authFleetController';
import * as bpCtrl from '../controllers/bookingPortalController';
import { razorpayGateway } from '../integrations/razorpayService';
import { authenticate, authorize } from '../middleware/authMiddleware';
import { validateBody } from '../middleware/errorMiddleware';
import {
  loginSchema,
  pickupInspectionSchema,
  quoteOrBookingSchema,
  registerSchema,
  returnInspectionSchema,
  vehicleCreateSchema,
} from '../validators/schemas';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'DRIVEHUB Enterprise API',
    databaseMode: getDatabaseMode(),
    cacheMode: cacheService.mode(),
    paymentProvider: razorpayGateway.providerMode(),
    isPaymentSimulated: razorpayGateway.isSimulated(),
    mapsMode: 'SIMULATED_DEMO',
  });
});

// Auth & Customer KYC
router.post('/auth/register', validateBody(registerSchema), afCtrl.register);
router.post('/auth/login', validateBody(loginSchema), afCtrl.login);
router.post('/auth/refresh', afCtrl.refresh);
router.post('/auth/forgot-password', afCtrl.forgotPassword);
router.post('/auth/reset-password', afCtrl.resetPassword);
router.get('/auth/me', authenticate, afCtrl.me);
router.post('/customers/documents', authenticate, afCtrl.uploadDocument);
router.post('/customers/saved/:vehicleId', authenticate, afCtrl.toggleSaved);
router.get('/notifications', authenticate, afCtrl.listNotifications);
router.post('/notifications/read-all', authenticate, afCtrl.readAllNotifications);
router.get('/support/tickets', authenticate, afCtrl.listTickets);
router.post('/support/tickets', authenticate, afCtrl.createTicket);
router.post('/reviews', authenticate, afCtrl.createReview);

// Fleet Discovery (Public)
router.get('/reference-data', afCtrl.getReferenceData);
router.get('/vehicles', afCtrl.getVehicles);
router.get('/vehicles/:id', afCtrl.getVehicleById);

// Pricing, Bookings & Payments
router.post('/bookings/quote', validateBody(quoteOrBookingSchema), bpCtrl.quoteRental);
router.post('/bookings', authenticate, validateBody(quoteOrBookingSchema), bpCtrl.createBooking);
router.get('/bookings', authenticate, bpCtrl.listBookings);
router.get('/bookings/:id', authenticate, bpCtrl.getBookingDetail);
router.post('/bookings/:id/extend', authenticate, bpCtrl.extendBooking);
router.post('/bookings/:id/cancel', authenticate, bpCtrl.cancelBooking);
router.post('/payments/verify', authenticate, bpCtrl.verifyPayment);
router.post('/payments/webhook', bpCtrl.paymentWebhook);
router.post('/payments/:bookingId/refund', authenticate, authorize(UserRole.ADMIN, UserRole.BRANCH_MANAGER), bpCtrl.refundBooking);

// Branch Manager Portal (Strictly Branch-Scoped in Service Layer)
router.get('/branch/dashboard', authenticate, authorize(UserRole.BRANCH_MANAGER, UserRole.ADMIN), bpCtrl.branchDashboard);
router.post('/branch/bookings/:bookingId/pickup', authenticate, authorize(UserRole.BRANCH_MANAGER, UserRole.ADMIN), validateBody(pickupInspectionSchema), bpCtrl.recordPickup);
router.post('/branch/bookings/:bookingId/return', authenticate, authorize(UserRole.BRANCH_MANAGER, UserRole.ADMIN), validateBody(returnInspectionSchema), bpCtrl.recordReturn);
router.post('/branch/vehicles/:vehicleId/maintenance', authenticate, authorize(UserRole.BRANCH_MANAGER, UserRole.ADMIN), bpCtrl.scheduleVehicleMaintenance);

// Operations Staff Portal (No Admin Financial Access)
router.get('/staff/dashboard', authenticate, authorize(UserRole.OPERATIONS_STAFF, UserRole.BRANCH_MANAGER, UserRole.ADMIN), bpCtrl.staffDashboard);
router.patch('/staff/tasks/:taskId', authenticate, authorize(UserRole.OPERATIONS_STAFF, UserRole.BRANCH_MANAGER, UserRole.ADMIN), bpCtrl.completeStaffTask);

// Admin Portal
router.get('/admin/analytics', authenticate, authorize(UserRole.ADMIN), bpCtrl.adminAnalytics);
router.get('/admin/finance', authenticate, authorize(UserRole.ADMIN), bpCtrl.adminFinance);
router.get('/admin/users', authenticate, authorize(UserRole.ADMIN), bpCtrl.adminUsers);
router.patch('/admin/users/:id/status', authenticate, authorize(UserRole.ADMIN), bpCtrl.adminUpdateUserStatus);
router.patch('/admin/documents/:id', authenticate, authorize(UserRole.ADMIN, UserRole.BRANCH_MANAGER), bpCtrl.adminVerifyDoc);
router.post('/admin/branches', authenticate, authorize(UserRole.ADMIN), bpCtrl.adminCreateBranch);
router.post('/admin/coupons', authenticate, authorize(UserRole.ADMIN), bpCtrl.adminCreateCoupon);
router.post('/admin/vehicles', authenticate, authorize(UserRole.ADMIN, UserRole.BRANCH_MANAGER), validateBody(vehicleCreateSchema), afCtrl.upsertVehicle);
router.put('/admin/vehicles/:id', authenticate, authorize(UserRole.ADMIN, UserRole.BRANCH_MANAGER), afCtrl.upsertVehicle);
router.delete('/admin/vehicles/:id', authenticate, authorize(UserRole.ADMIN), afCtrl.deleteVehicle);

export default router;
