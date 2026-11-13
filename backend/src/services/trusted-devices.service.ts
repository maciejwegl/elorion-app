import {
  createTrustedDevice,
  findAndMarkTrustedByTokenHash,
  revokeTrustedDevice,
} from "../repositories/trusted-devices.repository";
import { generateSecureToken, hashSecureToken } from "../utils/security-token";

type TrustedDevice = {
  id: string;
};

type RegisteredDevice = {
  deviceId: string;
  deviceToken: string;
};

export async function findTrustedDevice(
  userId: string,
  deviceToken: string | undefined,
): Promise<TrustedDevice | null> {
  if (!deviceToken || !/^[a-f0-9]{64}$/i.test(deviceToken)) {
    return null;
  }

  const deviceTokenHash = hashSecureToken(deviceToken);

  return findAndMarkTrustedByTokenHash(userId, deviceTokenHash);
}

export async function registerTrustedDevice(
  userId: string,
  userAgent: string | null,
  trustedUntil: Date,
): Promise<RegisteredDevice> {
  const deviceToken = generateSecureToken();

  const deviceTokenHash = hashSecureToken(deviceToken);

  const deviceId = await createTrustedDevice(
    userId,
    deviceTokenHash,
    userAgent,
    trustedUntil,
  );

  return {
    deviceId,
    deviceToken,
  };
}

export async function revokeDeviceForUser(
  userId: string,
  deviceId: string,
): Promise<boolean> {
  return revokeTrustedDevice(deviceId, userId);
}
