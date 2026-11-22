import { pool } from "../config/database";

type SessionRow = {
  userId: string;
};

export async function findSessionByTokenHash(
  tokenHash: string,
): Promise<SessionRow | null> {
  const result = await pool.query<SessionRow>(
    `
      SELECT
        user_id AS "userId"
      FROM sessions
      WHERE token_hash = $1
        AND expires_at > NOW()
        AND revoked_at IS NULL
      LIMIT 1
    `,
    [tokenHash],
  );

  return result.rows[0] ?? null;
}

export async function createSession(
  userId: string,
  tokenHash: string,
  expiresAt: Date,
): Promise<void> {
  await pool.query(
    `
      INSERT INTO sessions (
        user_id,
        token_hash,
        expires_at
      )
      VALUES ($1, $2, $3)
    `,
    [userId, tokenHash, expiresAt],
  );
}
