import { Request, Response, NextFunction } from "express";
import {
  prepareTransfer,
  verifyTransferRecipient,
} from "../services/transfers.service";
import { HttpError } from "../middleware/error.middleware";
import { TransferRequest } from "../types/transfer.types";

export async function verifyRecipient(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as {
      iban?: string;
      holderName?: string;
    };

    if (
      typeof body?.iban !== "string" ||
      typeof body?.holderName !== "string" ||
      !body.iban.trim() ||
      !body.holderName.trim()
    ) {
      res.status(400).json({
        message: "IBAN and recipient name are required.",
      });
      return;
    }

    const result = await verifyTransferRecipient(
      body.iban.trim(),
      body.holderName.trim(),
    );

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function createTransfer(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.id;

    if (!userId) {
      throw new HttpError(401, "Unauthorized");
    }

    const transferData = req.body as TransferRequest;

    const result = await prepareTransfer(userId, transferData);

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}
