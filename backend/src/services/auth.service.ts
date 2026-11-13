import {
  findCredentialsByCustomerNumber,
  recordFailedLoginAttempt,
  recordSuccessfulyLogin,
} from "../repositories/auth.repository";
import { verifyPassword } from "../utils/password";
import { findTrustedDevice } from "./trusted-devices.service";

const MAX_FAILED_LOGIN = 5;
const LOCK_DURATION_MINUTES = 15;

export type LoginCredentials =
  | {
      status: "TRUSTED_DEVICE";
      userId: string;
      deviceId: string;
    }
  | {
      status: "OTP_REQUIRED";
      userId: string;
    }
  | {
      status: "INVALID_CREDENTIALS";
    };

export async function varifyLoginCredentials(
  customerNumber: string,
  password: string,
  deviceToken?: string,
): Promise<LoginCredentials> {
  const user = await findCredentialsByCustomerNumber(customerNumber);

  if (!user) {
    return {
      status: "INVALID_CREDENTIALS",
    };
  }

  const isLocked =
    user.lockedUntil !== null && user.lockedUntil.getTime() > Date.now();

  if (isLocked) {
    return {
      status: "INVALID_CREDENTIALS",
    };
  }

  const isPasswordValid = await verifyPassword(password, user.passwordHash);

  if (!isPasswordValid) {
    await recordFailedLoginAttempt(
      user.id,
      MAX_FAILED_LOGIN,
      LOCK_DURATION_MINUTES,
    );

    return {
      status: "INVALID_CREDENTIALS",
    };
  }

  const trustedDevice = await findTrustedDevice(user.id, deviceToken);

  if (!trustedDevice) {
    return {
      status: "OTP_REQUIRED",
      userId: user.id,
    };
  }

  await recordSuccessfulyLogin(user.id);

  return {
    status: "TRUSTED_DEVICE",
    userId: user.id,
    deviceId: trustedDevice.id,
  };
}
