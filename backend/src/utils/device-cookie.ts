import type { Response, Request } from "express";
import { getCookieValue } from "./cookie";

const DEVICE_COOKIE_NAME = "elorion_device";

const DEVICE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export function setDeviceCookie(
  res: Response,
  deviceToken: string,
  trustedUntil: Date,
): void {
  res.cookie(DEVICE_COOKIE_NAME, deviceToken, {
    ...DEVICE_COOKIE_OPTIONS,
    expires: trustedUntil,
  });
}

export function getDeviceCookie(req: Request): string | undefined {
  return getCookieValue(req.headers.cookie, DEVICE_COOKIE_NAME);
}

export function clearDeviceCookie(res: Response): void {
  res.clearCookie(DEVICE_COOKIE_NAME, DEVICE_COOKIE_OPTIONS);
}
