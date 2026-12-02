import type { NextFunction, Request, Response } from "express";
import {
  getActiveLoansByUserId,
  getLoansOfferByUserId,
} from "../services/loans.service";
import { HttpError } from "../middleware/error.middleware";

export async function getActiveLoans(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "Authentication required.");
    }
    const userId = req.user.id;

    const activeLoans = await getActiveLoansByUserId(userId);

    res.status(200).json(activeLoans);
  } catch (error) {
    next(error);
  }
}

export async function getLoansOffer(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "Authentication required.");
    }
    const userId = req.user.id;

    const loansOffer = await getLoansOfferByUserId(userId);

    res.status(200).json(loansOffer);
  } catch (error) {
    next(error);
  }
}
