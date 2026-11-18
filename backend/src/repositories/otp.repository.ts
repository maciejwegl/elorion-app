import { pool } from "../config/database";

export type OtpPurpose =
  | "REGISTRATION"
  | "LOGIN_NEW_DEVICE"
  | "EXTERNAL_TRANSFER"
  | "LOAN"
  | "PASSWORD_CHANGE"
  | "SECURITY_CHANGE"
  | "PHONE_CHANGE";

export type OtpChallengeStatus = "PENDING" | "VERIFIED" | "EXPIRED" | "FAILED";

export type OtpChallengeRow = {
  id: string;
  purpose: OtpPurpose;
  userId: string | null;
  registrationId: string | null;
  pendingOperationId: string | null;
  phone: string;
  codeHash: string;
  status: OtpChallengeStatus;
  attempts: number;
  maxAttempts: number;
  resendCount: number;
  lastSentAt: Date;
  expiresAt: Date;
  consumedAt: Date | null;
};

export type OtpChallengeInput = {
  id: string;
  purpose: OtpPurpose;
  userId: string | null;
  registrationId: string | null;
  pendingOperationId: string | null;
  phone: string;
  codeHash: string;
  expiresAt: Date;
};

type OtpAttemptResult = {
  attempts: number;
  maxAttempts: number;
  status: OtpChallengeStatus;
};

// Create new OTP

export async function createOtpChallenge(
  challenge: OtpChallengeInput,
): Promise<void> {
  await pool.query(
    `
    INSERT INTO otp_challenges (
        id,
        purpose,
        user_id,
        registration_id,
        pending_operation_id,
        phone,
        code_hash,
        expires_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)  
    `,
    [
      challenge.id,
      challenge.purpose,
      challenge.userId,
      challenge.registrationId,
      challenge.pendingOperationId,
      challenge.phone,
      challenge.codeHash,
      challenge.expiresAt,
    ],
  );
}

// Find OTP by its ID

export async function findOtpChallengeById(
  challengeId: string,
): Promise<OtpChallengeRow | null> {
  const result = await pool.query<OtpChallengeRow>(
    `
        SELECT
            id,
            purpose,
            user_id AS "userId",
            registration_id AS "registrationId",
            pending_operation_id AS "pendingOperationId",
            phone,
            code_hash AS "codeHash",
            status,
            attempts,
            max_attempts AS "maxAttempts",
            resend_count AS "resendCount",
            last_sent_at AS "lastSentAt",
            expires_at AS "expiresAt",
            consumed_at AS "consumedAt"
        FROM otp_challenges
        WHERE id = $1
        LIMIT 1
        `,
    [challengeId],
  );

  return result.rows[0] ?? null;
}

// Record failed OTP

export async function recordFailedOtp(
  challengeId: string,
): Promise<OtpAttemptResult | null> {
  const result = await pool.query<OtpAttemptResult>(
    `
        UPDATE otp_challenges
           SET
            attempts = attempts + 1,
            status = CASE
                WHEN attempts + 1 >= max_attempts
                    THEN 'FAILED'
                ELSE 'PENDING'
            END
        WHERE id = $1
            AND status = 'PENDING'
            AND expires_at > NOW()
            AND attempts < max_attempts
        RETURNING
            attempts,
            max_attempts AS "maxAttempts",
            status
        `,
    [challengeId],
  );

  return result.rows[0] ?? null;
}

// Mark challenge as verified

export async function markVerifiedOtp(challengeId: string): Promise<boolean> {
  const result = await pool.query(
    `
    UPDATE otp_challenges
       SET
        status = 'VERIFIED',
        consumed_at = NOW()
    WHERE
        id = $1
      AND status = 'PENDING'
      AND expires_at > NOW()
      AND attempts < max_attempts
    RETURNING id

    `,
    [challengeId],
  );

  return result.rows.length > 0;
}

// Mark challenge as expired

export async function markExpiredOtp(challengeId: string): Promise<boolean> {
  const result = await pool.query(
    `
        UPDATE otp_challenges
           SET status = 'EXPIRED'
        WHERE id = $1
          AND status = 'PENDING'
          AND expires_at < NOW()
        RETURNING id
        `,
    [challengeId],
  );

  return result.rows.length > 0;
}
