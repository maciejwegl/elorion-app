import { NextFunction, Request, Response } from "express";
import { HttpError } from "./error.middleware";
import { getAuthUserBySessionToken } from "../services/sessions.service";

const SESSION_COOKIE_NAME = "elorion_session";

function getCookieValue(
  cookieHeader: string | undefined,
  cookieName: string,
): string | undefined {
  if (!cookieHeader) {
    return undefined;
  }

  const cookies = cookieHeader.split(";");

  for (const cookie of cookies) {
    const separatorIndex = cookie.indexOf("=");

    if (separatorIndex === -1) {
      continue;
    }

    const name = cookie.slice(0, separatorIndex).trim();
    const value = cookie.slice(separatorIndex + 1).trim();

    if (name === cookieName) {
      return value;
    }
  }

  return undefined;
}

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
