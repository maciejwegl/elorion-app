import { NextFunction, Request, Response } from "express";
import { HttpError } from "../middleware/error.middleware";
import { isValidDate } from "../utils/dateUtils";
import {
  getRecentTransactionsByUserId,
  getTransactionsByUserId,
} from "../services/transactions.service";
import { TransactionQuery } from "../types/transactions.types";
import { CursorSortMismatchError } from "../repositories/transactions.repository";

type TransactionType = "all" | "income" | "expense";
type TransactionSort = "latest" | "oldest" | "highest" | "lowest";
type TransactionDateRange = "all" | "14" | "30";

function getQueryString(value: unknown, name: string): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== "string") {
    throw new HttpError(400, `Invalid "${name}" parameter.`);
  }
  return value.trim();
}

function getOptionalNumber(value: unknown, name: string): number | undefined {
  const stringValue = getQueryString(value, name);

  if (stringValue === undefined) {
    return undefined;
  }
  const numberValue = Number(stringValue);
  if (!Number.isFinite(numberValue) || numberValue < 0) {
    throw new HttpError(400, `Invalid "${name}" parameter.`);
  }
  return numberValue;
}

function getTransactionQuery(query: Request["query"]): TransactionQuery {
  const accountId = getQueryString(query.accountId, "accountId");
  const type = getQueryString(query.type, "type") ?? "all";
  const dateRange = getQueryString(query.dateRange, "dateRange") ?? "all";
  const dateFrom = getQueryString(query.dateFrom, "dateFrom");
  const dateTo = getQueryString(query.dateTo, "dateTo");
  const amountFrom = getOptionalNumber(query.amountFrom, "amountFrom");
  const amountTo = getOptionalNumber(query.amountTo, "amountTo");
  const search = getQueryString(query.search, "search");
  const sort = getQueryString(query.sort, "sort") ?? "latest";
  const limitValue = getOptionalNumber(query.limit, "limit");
  const cursor = getQueryString(query.cursor, "cursor");

  const UUID_PATTERN = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

  if (accountId !== undefined && !UUID_PATTERN.test(accountId)) {
    throw new HttpError(400, "Invalid accountId parameter.");
  }

  if (!["all", "income", "expense"].includes(type)) {
    throw new HttpError(400, "Invalid transaction type.");
  }

  if (!["all", "14", "30"].includes(dateRange)) {
    throw new HttpError(400, "Invalid date range.");
  }

  if (!["latest", "oldest", "highest", "lowest"].includes(sort)) {
    throw new HttpError(400, "Invalid sort parameter.");
  }

  if (dateFrom !== undefined && !isValidDate(dateFrom)) {
    throw new HttpError(400, "Invalid dateFrom parameter.");
  }

  if (dateTo !== undefined && !isValidDate(dateTo)) {
    throw new HttpError(400, "Invalid dateTo parameter.");
  }

  if (dateFrom && dateTo && dateFrom > dateTo) {
    throw new HttpError(400, "dateFrom cannot be later than dateTo.");
  }

  if (
    amountFrom !== undefined &&
    amountTo !== undefined &&
    amountFrom > amountTo
  ) {
    throw new HttpError(400, "amountFrom cannot be greater than amountTo.");
  }

  if (search && search.length > 100) {
    throw new HttpError(400, "Search query is too long.");
  }

  if (cursor && cursor.length > 1000) {
    throw new HttpError(400, "Invalid cursor parameter.");
  }

  const limit = limitValue ?? 20;

  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    throw new HttpError(400, "Limit must be an integer between 1 and 50.");
  }

  return {
    accountId,
    type: type as TransactionType,
    dateRange: dateRange as TransactionDateRange,
    dateFrom,
    dateTo,
    amountFrom,
    amountTo,
    search,
    sort: sort as TransactionSort,
    limit,
    cursor,
  };
}

export async function getTransactions(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "Authentication required.");
    }
    const userId = req.user.id;

    const filters = getTransactionQuery(req.query);

    const result = await getTransactionsByUserId(userId, filters);

    res.status(200).json(result);
  } catch (error) {
    if (error instanceof CursorSortMismatchError) {
      next(new HttpError(400, error.message));
      return;
    }
    next(error);
  }
}

export async function getRecentTransactions(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "Authentication required.");
    }

    const userId = req.user.id;
    const response = await getRecentTransactionsByUserId(userId);

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}
