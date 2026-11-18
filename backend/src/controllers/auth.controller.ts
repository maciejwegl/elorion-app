import type { NextFunction, Request, Response } from "express";
import { verifyLoginCredentials } from "../services/auth.service";
import { getDeviceCookie, setDeviceCookie } from "../utils/device-cookie";
import { createUserSession } from "../services/sessions.service";
import { setSessionCookie } from "../utils/session-cookie";
import { pool } from "../config/database";
import {
  createOtpChallenge,
  verifyOtpChallenge,
} from "../services/otp.service";
import { sendOtpSms } from "../services/sms.service";
import { findOtpChallengeById } from "../repositories/otp.repository";
import { registerTrustedDevice } from "../services/trusted-devices.service";
import { recordSuccessfulLogin } from "../repositories/auth.repository";

const SESSION_DURATION_MS = 12 * 60 * 60 * 1000;
const TRUSTED_DEVICE_DURATION_MS = 30 * 24 * 60 * 60 * 1000;
const OTP_DURATION_MS = 5 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 30 * 1000;

const UUID_PATTERN = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export async function login(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { customerNumber, password } = req.body ?? {};

    if (
      typeof customerNumber !== "string" ||
      !/^\d{8}$/.test(customerNumber) ||
      typeof password !== "string" ||
      !password
    ) {
      res.status(400).json({
        status: "error",
        message: "Invalid login data",
      });

      return;
    }

    const result = await verifyLoginCredentials(
      customerNumber,
      password,
      getDeviceCookie(req),
    );

    if (result.status === "INVALID_CREDENTIALS") {
      res.status(401).json({ status: "INVALID_CREDENTIALS" });
      return;
    }

    if (result.status === "TRUSTED_DEVICE") {
      const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
      const sessionToken = await createUserSession(result.userId, expiresAt);

      setSessionCookie(res, sessionToken, expiresAt);

      res.json({ status: "AUTHENTICATED" });
      return;
    }

    const contactResult = await pool.query<{ phone: string }>(
      `
        SELECT phone
        FROM user_contact
        WHERE user_id = $1
          AND phone_verified_at IS NOT NULL
        LIMIT 1
        `,
      [result.userId],
    );

    const phone = contactResult.rows[0]?.phone;

    if (!phone) {
      res.status(403).json({
        status: "error",
        message: "No verified phone number is available.",
      });
      return;
    }

    const challenge = await createOtpChallenge({
      purpose: "LOGIN_NEW_DEVICE",
      userId: result.userId,
      phone,
      expiresAt: new Date(Date.now() + OTP_DURATION_MS),
    });

    await sendOtpSms(phone, challenge.code);

    res.json({
      status: "OTP_REQUIRED",
      challengeId: challenge.challengeId,
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyLoginOtp(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { challengeId, code } = req.body ?? {};

    if (
      typeof challengeId !== "string" ||
      !UUID_PATTERN.test(challengeId) ||
      typeof code !== "string"
    ) {
      res.status(400).json({
        status: "error",
        message: "Invalid OTP data",
      });

      return;
    }

    const challenge = await findOtpChallengeById(challengeId);

    if (
      !challenge ||
      challenge.purpose !== "LOGIN_NEW_DEVICE" ||
      !challenge.userId
    ) {
      res.status(400).json({ status: "error", message: "INVALID_CHALLENGE" });
      return;
    }

    const result = await verifyOtpChallenge(challengeId, code, {
      purpose: "LOGIN_NEW_DEVICE",
      userId: challenge.userId,
    });

    if (result.status !== "VERIFIED") {
      let statusCode: number;

      switch (result.status) {
        case "INVALID_CODE":
          statusCode = 400;
          break;
        case "ATTEMPTS_EXCEEDED":
          statusCode = 429;
          break;
        case "EXPIRED":
          statusCode = 410;
          break;
        case "ALREADY_USED":
          statusCode = 409;
          break;
        default:
          statusCode = 400;
      }

      res.status(statusCode).json(result);
      return;
    }

    const trustedUntil = new Date(Date.now() + TRUSTED_DEVICE_DURATION_MS);

    const device = await registerTrustedDevice(
      challenge.userId,
      req.get("user-agent") ?? null,
      trustedUntil,
    );

    const sessionExpiresAt = new Date(Date.now() + SESSION_DURATION_MS);

    const sessionToken = await createUserSession(
      challenge.userId,
      sessionExpiresAt,
    );

    await recordSuccessfulLogin(challenge.userId);

    setDeviceCookie(res, device.deviceToken, trustedUntil);
    setSessionCookie(res, sessionToken, sessionExpiresAt);

    res.json({ status: "AUTHENTICATED" });
  } catch (error) {
    {
      next(error);
    }
  }
}

export async function resendLoginOtp(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { challengeId } = req.body ?? {};

    if (typeof challengeId !== "string" || !UUID_PATTERN.test(challengeId)) {
      res.status(400).json({
        status: "error",
        message: "Invalid challenge ID.",
      });

      return;
    }

    const previousChallenge = await findOtpChallengeById(challengeId);

    if (
      !previousChallenge ||
      previousChallenge.purpose !== "LOGIN_NEW_DEVICE" ||
      !previousChallenge.userId ||
      previousChallenge.status !== "PENDING" ||
      previousChallenge.expiresAt.getTime() <= Date.now()
    ) {
      res.status(400).json({
        status: "INVALID_CHALLENGE",
      });
      return;
    }

    const challenge = await createOtpChallenge({
      purpose: "LOGIN_NEW_DEVICE",
      userId: previousChallenge.userId,
      phone: previousChallenge.phone,
      expiresAt: new Date(Date.now() + OTP_DURATION_MS),
    });

    await sendOtpSms(previousChallenge.phone, challenge.code);

    await pool.query(
      `
        UPDATE otp_challenges
        SET
            status = 'EXPIRED',
            resend_count = resend_count + 1
        WHERE id = $1
          AND status = 'PENDING'
        `,
      [challengeId],
    );

    res.json({
      status: "OTP_SENT",
      challengeId: challenge.challengeId,
    });
  } catch (error) {
    next(error);
  }
}
