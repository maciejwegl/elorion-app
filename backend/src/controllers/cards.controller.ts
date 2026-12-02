import type { NextFunction, Request, Response } from "express";
import { getCardsByUserId } from "../services/cards.service";
import { HttpError } from "../middleware/error.middleware";

export async function getCards(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "Authentication required.");
    }
    const userId = req.user.id;

    const cards = await getCardsByUserId(userId);

    res.status(200).json(cards);
  } catch (error) {
    next(error);
  }
}
