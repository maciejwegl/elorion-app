import { pool } from "../config/database";

type TrustedDeviceRow = {
  id: string;
};

export async function findAndMarkTrustedByTokenHash(
  userId: string,
  deviceTokenHash: string,
): Promise<TrustedDeviceRow | null> {
  const result = await pool.query<TrustedDeviceRow>(
    `
        UPDATE trusted_devices 
        SET last_used_at = NOW()
        WHERE user_id = $1
          AND device_token_hash = $2
          AND trusted_until > NOW()
          AND revoked_at IS NULL
        RETURNING id

        `,
    [userId, deviceTokenHash],
  );

  return result.rows[0] ?? null;
}

type CreateTrustedDeviceRow = {
  id: string;
};

export async function createTrustedDevice(
  userId: string,
  deviceTokenHash: string,
  userAgent: string | null,
  trustedUntil: Date,
): Promise<string> {
  const result = await pool.query<CreateTrustedDeviceRow>(
    `
        INSERT INTO trusted_devices (
        user_id,
        device_token_hash,
        user_agent,
        trusted_until
        )
        VALUES ($1, $2, $3, $4)
        RETURNING id
        `,
    [userId, deviceTokenHash, userAgent, trustedUntil],
  );

  const device = result.rows[0];

  if (!device) {
    throw new Error("Failed to create trusted device.");
  }

  return device.id;
}

export async function revokeTrustedDevice(
  deviceId: string,
  userId: string,
): Promise<boolean> {
  const result = await pool.query(
    `
    UPDATE trusted_devices
       SET revoked_at = NOW()
       WHERE id = $1
         AND user_id = $2
         AND revoked_at IS NULL     
    RETURNING id
    `,
    [deviceId, userId],
  );

  return result.rows.length > 0;
}
