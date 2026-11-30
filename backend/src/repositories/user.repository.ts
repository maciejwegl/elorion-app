import type { UserMe } from "../types/user.types";
import { pool } from "../config/database";

export async function getUserMe(userId: string): Promise<UserMe | null> {
  const result = await pool.query<UserMe>(
    `
    SELECT 
        up.first_name AS "firstName",
        up.last_name AS "lastName",
        us.locale,
        us.currency,
        us.timezone
    FROM user_personal up
    JOIN user_settings us ON us.user_id = up.user_id
    WHERE up.user_id = $1
    `,
    [userId],
  );

  return result.rows[0] ?? null;
}
