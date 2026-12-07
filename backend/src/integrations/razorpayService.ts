import crypto from 'crypto';
import Razorpay from 'razorpay';
import { env } from '../config/env';

class RazorpayRentalGateway {
  private client: Razorpay | null = null;
  constructor() {
    if (env.razorpayKeyId && env.razorpayKeySecret) {
      this.client = new Razorpay({ key_id: env.razorpayKeyId, key_secret: env.razorpayKeySecret });
    }
  }

  providerMode(): 'RAZORPAY_TEST' | 'DRIVEHUB_SIMULATOR' {
    return this.client ? 'RAZORPAY_TEST' : 'DRIVEHUB_SIMULATOR';
  }

  isSimulated(): boolean {
    return !this.client;
  }

  async createOrder(bookingNumber: string, amountInr: number) {
    if (this.client) {
      const o = await this.client.orders.create({ amount: Math.round(amountInr * 100), currency: 'INR', receipt: bookingNumber });
      return { provider: 'RAZORPAY_TEST' as const, providerOrderId: o.id, keyId: env.razorpayKeyId, isSimulated: false };
    }
    return {
      provider: 'DRIVEHUB_SIMULATOR' as const,
      providerOrderId: `dh_sim_${crypto.randomBytes(6).toString('hex')}`,
      keyId: 'rzp_test_drivehub_simulator',
      isSimulated: true,
    };
  }

  verifySignature(providerOrderId: string, providerPaymentId: string, signature: string, simulateFailure = false): boolean {
    if (simulateFailure) return false;
    if (this.client && env.razorpayKeySecret) {
      const expected = crypto.createHmac('sha256', env.razorpayKeySecret).update(`${providerOrderId}|${providerPaymentId}`).digest('hex');
      return expected === signature;
    }
    return Boolean(providerOrderId && providerPaymentId);
  }

  verifyWebhook(raw: string, header?: string): boolean {
    if (!header) return false;
    return crypto.createHmac('sha256', env.razorpayWebhookSecret).update(raw).digest('hex') === header;
  }
}

export const razorpayGateway = new RazorpayRentalGateway();
