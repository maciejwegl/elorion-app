import { pool } from "../config/database";
import type { Card } from "../types/cards.types";

type CardRow = Omit<Card, "maskedNumber">;

export async function findCardsByUserId(userId: string): Promise<CardRow[]> {
  const result = await pool.query<CardRow>(
    `SELECT
            id,
            name,
            product_type AS "productType",
            design_id AS "designId",
            network,
            linked_account_id AS "linkedAccountId",
            last_four_digits AS "lastFourDigits",
            expiry_date AS "expiryDate",
            status,
            credit_limit::float8 AS "creditLimit",
            available_credit::float8 AS "availableCredit"
        FROM cards
        WHERE user_id = $1
        ORDER BY created_at ASC
        `,
    [userId],
  );

  return result.rows;
}
