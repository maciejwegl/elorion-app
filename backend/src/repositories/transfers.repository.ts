import { mockBanksPool } from "../config/mockBanksDatabase";
import {
  BankAccountRow,
  TransferRequest,
  TransferType,
} from "../types/transfer.types";
import { pool } from "../config/database";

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

type PendingOperationType = "EXTERNAL_TRANSFER" | "INTERNAL_TRANSFER";

export interface PendingOperationRow {
  id: string;
  status: "PENDING_AUTHORIZATION";
  expires_at: Date;
  created_at: Date;
}

export async function insertPendingOperation(
  userId: string,
  type: PendingOperationType,
  payload: TransferRequest,
  payloadHash: string,
  expiresAt: Date,
): Promise<PendingOperationRow> {
  const result = await pool.query(
    `
        INSER INTO pending_operations (
            user_id,
            type, 
            payload,
            payload_hash,
            expires_at
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING
            id,
            status,
            expires_at,
            created_at
    `,
    [userId, type, payload, payloadHash, expiresAt],
  );

  return result.rows[0];
}
