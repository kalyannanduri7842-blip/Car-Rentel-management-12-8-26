import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AccountStatus, UserRole } from '../constants/enums';
import { BranchManager, Staff, User } from '../models';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';

export interface AuthContext {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  branchId?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthContext;
    }
  }
}

export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer ')) throw new UnauthorizedError('Missing Bearer token');
    const decoded = jwt.verify(auth.slice(7), env.jwtAccessSecret) as { sub: string; email: string; role: UserRole };
    const user = await User.findById(decoded.sub).select('fullName email role status');
    if (!user) throw new UnauthorizedError('User no longer exists');
    if (user.status === AccountStatus.SUSPENDED) throw new ForbiddenError('Account suspended by admin');

    let branchId: string | undefined;
    if (user.role === UserRole.BRANCH_MANAGER) {
      const bm = await BranchManager.findOne({ userId: user._id }).select('branchId');
      branchId = bm ? String(bm.branchId) : undefined;
    } else if (user.role === UserRole.OPERATIONS_STAFF) {
      const st = await Staff.findOne({ userId: user._id }).select('branchId');
      branchId = st ? String(st.branchId) : undefined;
    }

    req.user = {
      id: String(user._id),
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      branchId,
    };
    next();
  } catch (err) {
    next(err instanceof UnauthorizedError || err instanceof ForbiddenError ? err : new UnauthorizedError('Invalid token'));
  }
}

export function authorize(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) { next(new UnauthorizedError()); return; }
    if (!roles.includes(req.user.role)) {
      next(new ForbiddenError(`Role ${req.user.role} cannot access this resource`));
      return;
    }
    next();
  };
}
