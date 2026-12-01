import { Request, Response, NextFunction } from "express";
import { HttpError } from "../middleware/error.middleware";
import { getUserMeService } from "../services/user.service";

export async function getUserMe(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "Authentication required.");
    }

    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: "Authentication required." });
      return;
    }

    const user = await getUserMeService(userId);

    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
}
