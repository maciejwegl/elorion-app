import type { NextFunction, Request, Response } from "express";
import { getAccountsByUserId } from "../services/accounts.service";
import { HttpError } from "../middleware/error.middleware";

export async function getAccounts(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "Authentication required.");
    }
    const userId = req.user.id;

    const accounts = await getAccountsByUserId(userId);

    res.status(200).json(accounts);
  } catch (error) {
    next(error);
  }
}
