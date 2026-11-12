import type { NextFunction, Request, Response } from "express";

export class HttpError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export function notFoundHandler(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  next(
    new HttpError(404, `Endpoint not found: ${req.method} ${req.originalUrl}`),
  );
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (
    error instanceof HttpError &&
    error.statusCode >= 400 &&
    error.statusCode < 500
  ) {
    res.status(error.statusCode).json({
      status: "error",
      message: error.message,
    });
    return;
  }

  console.error("Backend error", error);

  res.status(500).json({
    status: "error",
    message: "Internal server error",
  });
}
