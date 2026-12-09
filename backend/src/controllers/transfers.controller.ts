import { Request, Response, NextFunction } from "express";
import { verifyTransferRecipient } from "../services/transfers.service";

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
