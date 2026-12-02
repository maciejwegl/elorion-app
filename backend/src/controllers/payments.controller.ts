import type { Request, Response, NextFunction } from "express";
import { HttpError } from "../middleware/error.middleware";
import {
  PaymentQuery,
  PaymentSort,
  PaymentStatus,
} from "../types/payments.types";
import { getQueryString } from "../utils/queryUtils";
import {
  getPaymentsByUserId,
  getUpcomingPaymentByUserId,
} from "../services/payments.service";

export async function getPayments(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "Authentication required.");
    }

    const status = getQueryString(req.query.status, "status");
    const sort = getQueryString(req.query.sort, "sort");

    if (status !== undefined && !["active", "inactive"].includes(status)) {
      throw new HttpError(400, 'Invalid "status" parameter.');
    }

    if (
      sort !== undefined &&
      !["nextPaymentDate", "amount", "title"].includes(sort)
    ) {
      throw new HttpError(400, 'Invalid "sort" parameter.');
    }

    const filters: PaymentQuery = {
      search: getQueryString(req.query.search, "search"),
      status: status as PaymentStatus | "all" | undefined,
      sort: sort as PaymentSort | undefined,
    };

    const payments = await getPaymentsByUserId(req.user.id, filters);

    res.status(200).json(payments);
  } catch (error) {
    next(error);
  }
}

export async function getUpcomingPayments(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "Authentication required.");
    }

    const payments = await getUpcomingPaymentByUserId(req.user.id);

    res.status(200).json(payments);
  } catch (error) {
    next(error);
  }
}
