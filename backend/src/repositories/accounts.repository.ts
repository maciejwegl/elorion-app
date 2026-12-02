import { pool } from "../config/database";
import type { AccountStatus } from "../types/account.types";

type AccountsRow = {
  id: string;
  name: string;
  productType: string;
  identificationType: string;
  identificationValue: string;
  currency: string;
  balance: string;
  interestRate: string;
  status: AccountStatus;
  isPrimary: boolean;
};

export async function findAccountByUserId(
  userId: string,
): Promise<AccountsRow[]> {
  const result = await pool.query<AccountsRow>(
    `SELECT
            id,
            name,
            product_type AS "productType",
            identification_type AS "identificationType",
            identification_value AS "identificationValue",
            currency,
            balance, 
            interest_rate AS "interestRate",
            status,
            is_primary AS "isPrimary"
        FROM accounts
        WHERE user_id = $1
        ORDER BY is_primary DESC, created_at ASC
        `,
    [userId],
  );

  return result.rows;
}
