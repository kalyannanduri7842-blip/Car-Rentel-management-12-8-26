import { BookingStatus } from '../constants/enums';
import { BadRequestError } from './errors';

const ALLOWED: Record<BookingStatus, BookingStatus[]> = {
  [BookingStatus.DRAFT]: [BookingStatus.PENDING_PAYMENT, BookingStatus.CANCELLED],
  [BookingStatus.PENDING_VERIFICATION]: [BookingStatus.PENDING_PAYMENT, BookingStatus.CONFIRMED, BookingStatus.CANCELLED],
  [BookingStatus.PENDING_PAYMENT]: [BookingStatus.CONFIRMED, BookingStatus.CANCELLED],
  [BookingStatus.CONFIRMED]: [BookingStatus.READY_FOR_PICKUP, BookingStatus.ACTIVE_RENTAL, BookingStatus.CANCELLED, BookingStatus.REFUND_PENDING],
  [BookingStatus.READY_FOR_PICKUP]: [BookingStatus.ACTIVE_RENTAL, BookingStatus.CANCELLED],
  [BookingStatus.ACTIVE_RENTAL]: [BookingStatus.EXTENSION_REQUESTED, BookingStatus.RETURN_PENDING, BookingStatus.UNDER_INSPECTION, BookingStatus.COMPLETED],
  [BookingStatus.EXTENSION_REQUESTED]: [BookingStatus.ACTIVE_RENTAL, BookingStatus.RETURN_PENDING],
  [BookingStatus.RETURN_PENDING]: [BookingStatus.UNDER_INSPECTION, BookingStatus.COMPLETED],
  [BookingStatus.UNDER_INSPECTION]: [BookingStatus.COMPLETED, BookingStatus.DISPUTED],
  [BookingStatus.COMPLETED]: [BookingStatus.REFUND_PENDING],
  [BookingStatus.CANCELLATION_REQUESTED]: [BookingStatus.CANCELLED, BookingStatus.REFUND_PENDING],
  [BookingStatus.CANCELLED]: [BookingStatus.REFUND_PENDING, BookingStatus.REFUNDED],
  [BookingStatus.REFUND_PENDING]: [BookingStatus.REFUNDED],
  [BookingStatus.REFUNDED]: [],
  [BookingStatus.DISPUTED]: [BookingStatus.COMPLETED, BookingStatus.REFUNDED],
};

export function assertValidBookingTransition(from: BookingStatus, to: BookingStatus): void {
  if (from === to) return;
  if (!(ALLOWED[from] || []).includes(to)) {
    throw new BadRequestError(`Invalid booking status transition from ${from} to ${to}`);
  }
}
