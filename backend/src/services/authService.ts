import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AccountStatus, UserRole } from '../constants/enums';
import { CustomerProfile, IUser, User } from '../models';
import { ConflictError, ForbiddenError, NotFoundError, UnauthorizedError } from '../utils/errors';
import { notifyUser, recordAudit } from './notificationAuditService';

function signTokens(user: IUser) {
  const accessToken = jwt.sign(
    { sub: String(user._id), email: user.email, role: user.role },
    env.jwtAccessSecret,
    { expiresIn: env.jwtAccessExpiresIn as jwt.SignOptions['expiresIn'] }
  );
  const refreshToken = jwt.sign(
    { sub: String(user._id), jti: crypto.randomUUID() },
    env.jwtRefreshSecret,
    { expiresIn: env.jwtRefreshExpiresIn as jwt.SignOptions['expiresIn'] }
  );
  return { accessToken, refreshToken };
}

export async function registerCustomer(input: {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  city?: string;
  drivingLicenseNo?: string;
}) {
  if (await User.findOne({ email: input.email.toLowerCase().trim() })) {
    throw new ConflictError('An account with this email already exists');
  }
  const user = await User.create({
    fullName: input.fullName.trim(),
    email: input.email.toLowerCase().trim(),
    phone: input.phone,
    passwordHash: await bcrypt.hash(input.password, 10),
    role: UserRole.CUSTOMER,
    status: AccountStatus.ACTIVE,
  });
  await CustomerProfile.create({
    userId: user._id,
    city: input.city || 'Hyderabad',
    drivingLicenseNo: input.drivingLicenseNo || `DL-TS-${Date.now().toString().slice(-8)}`,
  });
  const tokens = signTokens(user);
  user.refreshTokens = [tokens.refreshToken];
  await user.save();

  await notifyUser({ userId: String(user._id), title: 'Welcome to DRIVEHUB', message: 'Your car rental account is active.', type: 'REGISTRATION' });
  await recordAudit({ actorId: String(user._id), actorEmail: user.email, actorRole: user.role, action: 'CUSTOMER_REGISTERED', entityType: 'User', entityId: String(user._id) });

  return { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role } };
}

export async function login(email: string, password: string) {
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new UnauthorizedError('Invalid email or password');
  }
  if (user.status === AccountStatus.SUSPENDED) throw new ForbiddenError('Account suspended');

  const tokens = signTokens(user);
  user.refreshTokens = [...user.refreshTokens.slice(-4), tokens.refreshToken];
  user.lastLoginAt = new Date();
  await user.save();
  await recordAudit({ actorId: String(user._id), actorEmail: user.email, actorRole: user.role, action: 'USER_LOGIN', entityType: 'User', entityId: String(user._id) });
  return { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role } };
}

export async function refresh(refreshToken: string) {
  try {
    const decoded = jwt.verify(refreshToken, env.jwtRefreshSecret) as { sub: string };
    const user = await User.findById(decoded.sub);
    if (!user || !user.refreshTokens.includes(refreshToken)) throw new UnauthorizedError('Invalid refresh token');
    const next = signTokens(user);
    user.refreshTokens = [...user.refreshTokens.filter((t) => t !== refreshToken).slice(-4), next.refreshToken];
    await user.save();
    return { accessToken: next.accessToken, refreshToken: next.refreshToken, user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role } };
  } catch {
    throw new UnauthorizedError('Expired or invalid refresh token');
  }
}

export async function forgotPassword(email: string) {
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) throw new NotFoundError('User not found');
  const token = crypto.randomBytes(16).toString('hex');
  user.resetPasswordToken = token;
  user.resetPasswordExpires = new Date(Date.now() + 3600 * 1000);
  await user.save();
  return { message: 'Reset token issued', resetToken: token };
}

export async function resetPassword(token: string, newPassword: string) {
  const user = await User.findOne({ resetPasswordToken: token, resetPasswordExpires: { $gt: new Date() } });
  if (!user) throw new UnauthorizedError('Reset token expired or invalid');
  user.passwordHash = await bcrypt.hash(newPassword, 10);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  user.refreshTokens = [];
  await user.save();
}
