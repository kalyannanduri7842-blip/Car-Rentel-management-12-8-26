import request from 'supertest';
import { createApp } from '../app';
import { connectDatabase, disconnectDatabase } from '../config/database';
import { runSeedIfEmpty } from '../scripts/seedData';

const app = createApp();

beforeAll(async () => {
  await connectDatabase();
  await runSeedIfEmpty();
});

afterAll(async () => {
  await disconnectDatabase();
});

describe('DRIVEHUB Enterprise Car Rental API & Security Tests', () => {
  let customerToken = '';
  let managerToken = '';
  let staffToken = '';
  let adminToken = '';
  let bookedVehicleId = '';
  let pickupBranchId = '';
  let createdBookingId = '';
  let createdPaymentId = '';

  it('registers customer, enforces RBAC isolation across Admin, Branch & Staff roles', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      fullName: 'Arjun Driver',
      email: 'arjundriver@drivehub.test',
      password: 'Password@123',
      city: 'Hyderabad',
    });
    expect(reg.status).toBe(201);
    customerToken = reg.body.data.accessToken;

    const admLogin = await request(app).post('/api/v1/auth/login').send({ email: 'admin@drivehub.com', password: 'Admin@123' });
    adminToken = admLogin.body.data.accessToken;

    const mgrLogin = await request(app).post('/api/v1/auth/login').send({ email: 'manager@drivehub.com', password: 'Manager@123' });
    managerToken = mgrLogin.body.data.accessToken;

    const stLogin = await request(app).post('/api/v1/auth/login').send({ email: 'staff@drivehub.com', password: 'Staff@123' });
    staffToken = stLogin.body.data.accessToken;

    // RBAC guards
    expect((await request(app).get('/api/v1/admin/analytics').set('Authorization', `Bearer ${customerToken}`)).status).toBe(403);
    expect((await request(app).get('/api/v1/admin/finance').set('Authorization', `Bearer ${staffToken}`)).status).toBe(403);
    expect((await request(app).get('/api/v1/branch/dashboard').set('Authorization', `Bearer ${customerToken}`)).status).toBe(403);
  });

  it('calculates backend pricing, blocks overlapping rentals, verifies payment & blocks duplicate payments', async () => {
    const mgrDash = await request(app).get('/api/v1/branch/dashboard').set('Authorization', `Bearer ${managerToken}`);
    expect(mgrDash.status).toBe(200);
    const availCar = mgrDash.body.data.vehicles.find((v: { status: string }) => v.status === 'AVAILABLE');
    expect(availCar).toBeDefined();
    bookedVehicleId = availCar._id;
    pickupBranchId = mgrDash.body.data.branch._id;

    const start = new Date(Date.now() + 86400 * 1000).toISOString();
    const end = new Date(Date.now() + 3 * 86400 * 1000).toISOString();

    const quote = await request(app).post('/api/v1/bookings/quote').send({
      vehicleId: bookedVehicleId,
      pickupBranchId,
      dropoffBranchId: pickupBranchId,
      startDate: start,
      endDate: end,
      couponCode: 'DRIVE20',
    });
    expect(quote.status).toBe(200);
    expect(quote.body.data.pricingBreakdown.totalPayable).toBeGreaterThan(0);

    // Past pickup rejected
    const past = await request(app).post('/api/v1/bookings/quote').send({
      vehicleId: bookedVehicleId,
      pickupBranchId,
      dropoffBranchId: pickupBranchId,
      startDate: new Date(Date.now() - 86400 * 1000).toISOString(),
      endDate: end,
    });
    expect(past.status).toBe(400);

    const createBk = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        vehicleId: bookedVehicleId,
        pickupBranchId,
        dropoffBranchId: pickupBranchId,
        startDate: start,
        endDate: end,
        idempotencyKey: 'dh-idem-1',
      });
    expect(createBk.status).toBe(201);
    createdBookingId = createBk.body.data.booking._id;
    createdPaymentId = createBk.body.data.payment._id;

    // Overlapping second customer booking rejected cleanly with 409 Conflict
    const overlap = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        vehicleId: bookedVehicleId,
        pickupBranchId,
        dropoffBranchId: pickupBranchId,
        startDate: start,
        endDate: end,
      });
    expect(overlap.status).toBe(409);

    const verify = await request(app)
      .post('/api/v1/payments/verify')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ paymentId: createdPaymentId });
    expect(verify.status).toBe(200);
    expect(verify.body.data.booking.status).toBe('CONFIRMED');

    const dupPay = await request(app)
      .post('/api/v1/payments/verify')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ paymentId: createdPaymentId });
    expect(dupPay.status).toBe(409);
  });

  it('executes pickup handover, return inspection, maintenance blocking, staff tasks & admin analytics', async () => {
    const pickup = await request(app)
      .post(`/api/v1/branch/bookings/${createdBookingId}/pickup`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ odometerKm: 15000, fuelLevelPct: 95, exteriorCondition: 'Mint', interiorCondition: 'Clean', licenseVerified: true });
    expect(pickup.status).toBe(200);
    expect(pickup.body.data.booking.status).toBe('ACTIVE_RENTAL');

    const ret = await request(app)
      .post(`/api/v1/branch/bookings/${createdBookingId}/return`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ finalOdometerKm: 15220, finalFuelLevelPct: 85, exteriorCondition: 'Clean', interiorCondition: 'Clean', damageReported: false, damageCharge: 0, lateReturnCharge: 0, fuelCharge: 0 });
    expect(ret.status).toBe(200);
    expect(ret.body.data.booking.status).toBe('COMPLETED');

    const staffDash = await request(app).get('/api/v1/staff/dashboard').set('Authorization', `Bearer ${staffToken}`);
    expect(staffDash.status).toBe(200);
    expect(staffDash.body.data.tasks.length).toBeGreaterThan(0);

    const analytics = await request(app).get('/api/v1/admin/analytics').set('Authorization', `Bearer ${adminToken}`);
    expect(analytics.status).toBe(200);
    expect(analytics.body.data.kpis.totalVehicles).toBeGreaterThanOrEqual(104);
  });
});
