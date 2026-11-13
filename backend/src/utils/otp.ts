import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

const OPT_LENGHT = 6;

function getOtpSecret(): Buffer {
  const secret = process.env.OTP_HMAC_SECRET;

  if (!secret || !/^[a-f0-9]{64}$/i.test(secret)) {
    throw new Error("OTP_HMAC_SECRET must be a 32-byte hexadecimal key.");
  }

  return Buffer.from(secret, "hex");
}

export function generateOtpCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(OPT_LENGHT, "0");
}

export function hashOtpCode(code: string): string {
  if (!/^\d{6}$/.test(code)) {
    throw new Error("OTP code must contain exactly 6 digits.");
  }

  return createHmac("sha256", getOtpSecret()).update(code).digest("hex");
}

export function verifyOtpCode(code: string, expectedHash: string): boolean {
  if (!/^\d{6}$/.test(code) || !/^[a-f0-9]{64}$/i.test(expectedHash)) {
    return false;
  }

  const actualHash = Buffer.from(hashOtpCode(code), "hex");
  const storedHash = Buffer.from(expectedHash, "hex");

  return timingSafeEqual(actualHash, storedHash);
}
