import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

const OPT_LENGTH = 6;
const OPT_PATTERN = /^\d{6}$/;
const UUID_PATTERN = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

function getOtpSecret(): Buffer {
  const secret = process.env.OTP_HMAC_SECRET;

  if (!secret || !/^[a-f0-9]{64}$/i.test(secret)) {
    throw new Error("OTP_HMAC_SECRET must be a 32-byte hexadecimal key.");
  }

  return Buffer.from(secret, "hex");
}

export function generateOtpCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(OPT_LENGTH, "0");
}

export function hashOtpCode(code: string, challengeId: string): string {
  if (!OPT_PATTERN.test(code)) {
    throw new Error("OTP code must contain exactly 6 digits.");
  }

  if (!UUID_PATTERN.test(challengeId)) {
    throw new Error("Invalid OTP challenge ID.");
  }

  return createHmac("sha256", getOtpSecret())
    .update(`elorion:otp:v1:${challengeId}:${code}`, "utf-8")
    .digest("hex");
}

export function verifyOtpCode(
  code: string,
  challengeId: string,
  expectedHash: string,
): boolean {
  if (
    !OPT_PATTERN.test(code) ||
    !UUID_PATTERN.test(challengeId) ||
    !/^[a-f0-9]{64}$/i.test(expectedHash)
  ) {
    return false;
  }

  const actualHash = Buffer.from(hashOtpCode(code, challengeId), "hex");
  const storedHash = Buffer.from(expectedHash, "hex");

  return timingSafeEqual(actualHash, storedHash);
}
