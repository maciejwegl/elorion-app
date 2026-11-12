import { pool } from "../config/database";

export async function findAccountByUserId(userId: string) {
  const result = await pool.query(
    `SELECT
            id,
            name,
            product_type,
            identification_type,
            identification_value,
            currency,
            balance, 
            interest_rate,
            status,
            is_primary
        FROM accounts
        WHERE user_id = $1
        ORDER BY is_primary DESC, created_at ASC
        `,
    [userId],
  );

  return result.rows;
}
