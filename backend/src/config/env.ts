import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 8090),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5178',
  mongoUri: process.env.MONGO_URI || '',
  mongoLocalFallback: process.env.MONGO_LOCAL_FALLBACK !== 'false',
  redisUrl: process.env.REDIS_URL || '',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'DriveHubEnterpriseAccessJwtSecretKey2026SuperSecureHS256',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'DriveHubEnterpriseRefreshJwtSecretKey2026SuperSecureHS256',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '1d',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || 'drivehub_dev_webhook_secret',
  googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
};
