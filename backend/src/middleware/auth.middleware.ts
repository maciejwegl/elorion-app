import { NextFunction, Request, Response } from "express";
import { HttpError } from "./error.middleware";
import { getAuthUserBySessionToken } from "../services/sessions.service";
import { getCookieValue } from "../utils/cookie";

const SESSION_COOKIE_NAME = "elorion_session";

export async function authenticateSession(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const sessionToken = getCookieValue(
      req.headers.cookie,
      SESSION_COOKIE_NAME,
    );

    if (!sessionToken) {
      throw new HttpError(401, "Authentication required.");
    }

    const user = await getAuthUserBySessionToken(sessionToken);

    if (!user) {
      throw new HttpError(401, "Invalid or expired session.");
    }

    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
}
