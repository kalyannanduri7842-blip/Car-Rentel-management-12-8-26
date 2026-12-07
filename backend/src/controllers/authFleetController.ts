import { NextFunction, Request, Response } from 'express';
import { CustomerDocument, CustomerProfile, Notification, Review, SupportTicket, User, Vehicle } from '../models';
import * as authService from '../services/authService';
import * as fleetService from '../services/fleetService';
import { NotFoundError } from '../utils/errors';

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await authService.registerCustomer(req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await authService.login(req.body.email, req.body.password);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await authService.refresh(req.body.refreshToken);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await authService.forgotPassword(req.body.email);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req: Request, res: Response, next: NextFunction) {
  try {
    await authService.resetPassword(req.body.token, req.body.newPassword);
    res.json({ success: true, message: 'Password updated cleanly' });
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    const [user, profile, documents] = await Promise.all([
      User.findById(req.user!.id).select('-passwordHash -refreshTokens').lean(),
      CustomerProfile.findOne({ userId: req.user!.id }).lean(),
      CustomerDocument.find({ userId: req.user!.id }).lean(),
    ]);
    res.json({ success: true, data: { user, profile, documents, branchId: req.user!.branchId } });
  } catch (err) {
    next(err);
  }
}

export async function uploadDocument(req: Request, res: Response, next: NextFunction) {
  try {
    const doc = await CustomerDocument.create({
      userId: req.user!.id,
      documentType: req.body.documentType || 'DRIVING_LICENCE',
      documentNumber: req.body.documentNumber,
      expiryDate: req.body.expiryDate ? new Date(req.body.expiryDate) : undefined,
      fileUrl: req.body.fileUrl || '/docs/customer-dl.pdf',
      verificationStatus: 'PENDING',
    });
    res.status(201).json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
}

export async function getReferenceData(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await fleetService.listReferenceData();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getVehicles(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await fleetService.searchVehicles({
      q: req.query.q as string,
      city: req.query.city as string,
      branchId: req.query.branchId as string,
      category: req.query.category as string,
      transmission: req.query.transmission as string,
      fuelType: req.query.fuelType as string,
      brand: req.query.brand as string,
      minSeats: req.query.minSeats ? Number(req.query.minSeats) : undefined,
      maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
      sortBy: req.query.sortBy as string,
      page: req.query.page ? Number(req.query.page) : 0,
      limit: req.query.limit ? Number(req.query.limit) : 24,
      includeMaintenance: req.query.includeMaintenance === 'true',
    });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getVehicleById(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await fleetService.getVehicleDetails(String(req.params.id));
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function toggleSaved(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await fleetService.toggleSavedVehicle(req.user!.id, String(req.params.vehicleId));
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function createReview(req: Request, res: Response, next: NextFunction) {
  try {
    const review = await Review.create({
      bookingId: req.body.bookingId,
      vehicleId: req.body.vehicleId,
      customerId: req.user!.id,
      rating: req.body.rating,
      comment: req.body.comment || '',
    });
    const all = await Review.find({ vehicleId: req.body.vehicleId });
    const avg = all.reduce((s, r) => s + r.rating, 0) / Math.max(1, all.length);
    await Vehicle.findByIdAndUpdate(req.body.vehicleId, { avgRating: Number(avg.toFixed(1)), totalReviews: all.length });
    res.status(201).json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
}

export async function createTicket(req: Request, res: Response, next: NextFunction) {
  try {
    const ticket = await SupportTicket.create({
      ticketNumber: `DH-TKT-${Date.now().toString().slice(-6)}`,
      customerId: req.user!.id,
      bookingId: req.body.bookingId || undefined,
      category: req.body.category || 'Rental Inquiry',
      subject: req.body.subject,
      description: req.body.description,
    });
    res.status(201).json({ success: true, data: ticket });
  } catch (err) {
    next(err);
  }
}

export async function listTickets(req: Request, res: Response, next: NextFunction) {
  try {
    const filter = req.user!.role === 'ADMIN' ? {} : { customerId: req.user!.id };
    const data = await SupportTicket.find(filter).populate('customerId', 'fullName').sort({ createdAt: -1 }).lean();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function listNotifications(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await Notification.find({ userId: req.user!.id }).sort({ createdAt: -1 }).limit(30).lean();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function readAllNotifications(req: Request, res: Response, next: NextFunction) {
  try {
    await Notification.updateMany({ userId: req.user!.id, isRead: false }, { isRead: true });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

export async function upsertVehicle(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id ? String(req.params.id) : null;
    const data = await fleetService.upsertVehicle(req.user!.role, req.user!.branchId, id, req.body);
    res.status(id ? 200 : 201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function deleteVehicle(req: Request, res: Response, next: NextFunction) {
  try {
    const v = await Vehicle.findByIdAndDelete(String(req.params.id));
    if (!v) throw new NotFoundError('Vehicle not found');
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}
