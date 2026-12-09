import { mockBanksPool } from "../config/mockBanksDatabase";
import { BankAccountRow } from "../types/transfer.types";

export async function findBankAccountByIban(
  iban: string,
): Promise<BankAccountRow | null> {
  const result = await mockBanksPool.query<BankAccountRow>(
    `
            SELECT
                iban,
                holder_name,
                close_match_test_name,
                status
            FROM mock_bank_accounts
            WHERE iban = $1
            LIMIT 1
        `,
    [iban],
  );
  return result.rows[0] ?? null;
}
