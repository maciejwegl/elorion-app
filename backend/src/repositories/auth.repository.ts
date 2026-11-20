import { pool } from "../config/database";

type UserCredentialsRow = {
  id: string;
  passwordHash: string;
  failedLoginAttempts: number;
  lockedUntil: Date | null;
};

export async function findCredentialsByCustomerNumber(
  customerNumber: string,
): Promise<UserCredentialsRow | null> {
  const result = await pool.query<UserCredentialsRow>(
    `
    SELECT
        id, 
        password_hash AS "passwordHash",
        failed_login_attempts AS "failedLoginAttempts",
        locked_until AS "lockedUntil"
    FROM users
    WHERE customer_number = $1
    LIMIT 1
    `,
    [customerNumber],
  );

  return result.rows[0] ?? null;
}

export async function recordSuccessfulLogin(userId: string): Promise<void> {
  await pool.query(
    `
        UPDATE users
        SET
            failed_login_attempts = 0,
            locked_until = NULL,
            last_login = NOW(),
            updated_at = NOW()
        WHERE id = $1
        `,
    [userId],
  );
}

type LoginAttemptState = {
  failedLoginAttempts: number;
  lockedUntil: Date | null;
};

export async function recordFailedLoginAttempt(
  userId: string,
  maxAttempts: number,
  lockMinutes: number,
): Promise<LoginAttemptState | null> {
  const result = await pool.query<LoginAttemptState>(
    `
          UPDATE users
          SET
            failed_login_attempts = CASE
              WHEN locked_until IS NOT NULL AND locked_until <= NOW()
                THEN 1
              ELSE failed_login_attempts + 1
             END,
             locked_until = CASE
               WHEN (
                CASE 
                  WHEN locked_until IS NOT NULL AND locked_until <= NOW()
                    THEN 1
                  ELSE failed_login_attempts + 1
              END
             ) >= $2
              THEN NOW() + ($3::int * INTERVAL '1 minute')
            ELSE NULL
            END,
            updated_at = NOW()
            WHERE id = $1
            RETURNING
              failed_login_attempts AS "failedLoginAttempts",
              locked_until AS "lockedUntil"
          `,
    [userId, maxAttempts, lockMinutes],
  );

  return result.rows[0] ?? null;
}

export async function isNationalIdRegistered(
  nationalIdType: "PESEL" | "OTHER",
  nationalIdNumber: string,
): Promise<boolean> {
  const result = await pool.query<{ exists: boolean }>(
    `
    SELECT EXISTS (
      SELECT 1
      FROM user_personal
      WHERE national_id_type = $1
        AND national_id_number = $2
    ) AS exists
    `,
    [nationalIdType, nationalIdNumber],
  );

  return result.rows[0]?.exists ?? false;
}
