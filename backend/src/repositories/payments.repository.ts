import { pool } from "../config/database";
import { PaymentQuery, PaymentRow, PaymentSort } from "../types/payments.types";

const paymentSelect = `
    SELECT
        id,
        status,
        title,
        type,
        sender_name AS "senderName",
        sender_account_number AS "senderAccountNumber",
        recipient_name AS "recipientName",
        recipient_account_number AS "recipientAccountNumber",
        account_id AS "accountId",
        product_id AS "productId",
        product_name AS "productName",
        product_type AS "productType",
        category_id AS "categoryId",
        category_name AS "categoryName",
        amount::float8 AS amount,
        currency,
        frequency,
        start_date::text AS "startDate",
        next_payment_date::text AS "nextPaymentDate",
        end_date::text AS "endDate",
        last_execution::text AS "lastExecution",
        created_at AS "createdAt"
      FROM recurring_payments
`;

const sortOptions: Record<PaymentSort, string> = {
  nextPaymentDate: "next_payment_date ASC",
  amount: "amount ASC",
  title: "title ASC",
};

export async function findPaymentsByUserId(
  userId: string,
  filters: PaymentQuery,
): Promise<PaymentRow[]> {
  const sort: PaymentSort = filters.sort ?? "nextPaymentDate";
  const search = filters.search?.trim();

  const values = [
    userId,
    filters.status ?? null,
    search ? `%${search}%` : null,
  ];

  const query = `
    ${paymentSelect}
    WHERE user_id = $1

        -- Status filter
        AND (
            $2::text IS NULL
            OR status = $2
        )

        -- Text search
        AND (
            $3::text IS NULL
            OR (
                title ILIKE $3
                OR recipient_name ILIKE $3
                OR recipient_account_number ILIKE $3
            )
        )

    ORDER BY ${sortOptions[sort]}, created_at DESC
  `;

  const result = await pool.query<PaymentRow>(query, values);

  return result.rows;
}

export async function findUpcomingPaymentsByUserId(
  userId: string,
): Promise<PaymentRow[]> {
  const result = await pool.query<PaymentRow>(
    `
      ${paymentSelect}
      WHERE user_id = $1
        AND status = 'active'
        AND next_payment_date >= CURRENT_DATE
      ORDER BY next_payment_date ASC, created_at DESC
      LIMIT 4`,
    [userId],
  );

  return result.rows;
}
