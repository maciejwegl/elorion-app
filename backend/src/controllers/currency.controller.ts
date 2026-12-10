import { Request, Response, NextFunction } from "express";
import { CurrencyQuoteQuery } from "../types/currency.types";
import { createCurrencyQuote } from "../services/currency.service";

export async function getCurrencyQuote(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const quote = await createCurrencyQuote(
      req.query as unknown as CurrencyQuoteQuery,
    );

    res.status(200).json({
      data: quote,
    });
  } catch (error) {
    next(error);
  }
}
