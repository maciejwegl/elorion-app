// import {
//   Transaction,
//   TransactionCursor,
//   TransactionQuery,
//   TransactionRow,
//   TransactionSort,
//   TransactionsRepositoryResult,
// } from "../types/transactions.types";
// import { pool } from "../config/database";

// const transactionSelect = `
//     SELECT
//         id,
//         sender_name AS "senderName",
//         sender_account_number AS "senderAccountNumber",
//         recipient_name AS "recipientName",
//         recipient_account_number AS "recipientAccountNumber",
//         title,
//         type,
//         account_id AS "accountId",
//         account_name AS "accountName",
//         product_id AS "productId",
//         product_name AS "productName",
//         product_type AS "productType",
//         category_id AS "categoryId",
//         category_name AS "categoryName",
//         amount,
//         ABS(amount)::text AS "cursorAmount",
//         currency,
//         date,
//         to_char(date AT TIME ZONE 'UTC',
//          'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'
//         ) AS "cursorDate"
//     FROM transactions
//     `;

// function encodeCursor(cursor: TransactionCursor): string {
//   return Buffer.from(JSON.stringify(cursor)).toString("base64url");
// }

// function decodeCursor(cursor: string): TransactionCursor {
//   const cursorBuffer = Buffer.from(cursor, "base64url");
//   const cursorJson = cursorBuffer.toString("utf8");
//   const parsedCursor: unknown = JSON.parse(cursorJson);

//   if (
//     typeof parsedCursor !== "object" ||
//     parsedCursor === null ||
//     !("id" in parsedCursor) ||
//     typeof parsedCursor.id !== "string"
//   ) {
//     throw new Error("Invalid transaction cursor.");
//   }

//   return parsedCursor as TransactionCursor;
// }

// function mapTransaction(row: TransactionRow): Transaction {
//   return {
//     id: row.id,
//     sender: {
//       name: row.senderName,
//       accountNumber: row.senderAccountNumber,
//     },
//     recipient: {
//       name: row.recipientName,
//       accountNumber: row.recipientAccountNumber,
//     },
//     title: row.title,
//     type: row.type,
//     accountId: row.accountId,
//     accountName: row.accountName,
//     product:
//       row.productId !== null
//         ? {
//             id: row.productId,
//             name: row.productName,
//             type: row.productType,
//           }
//         : null,
//     category:
//       row.categoryId !== null
//         ? {
//             id: row.categoryId,
//             name: row.categoryName,
//           }
//         : null,
//     amount: Number(row.amount),
//     currency: row.currency,
//     date: row.date.toISOString(),
//   };
// }

// export class CursorSortMismatchError extends Error {}

// export async function findTransactionsByUserId(
//   userId: string,
//   filters: TransactionQuery,
// ): Promise<TransactionsRepositoryResult> {
//   const sort: TransactionSort = filters.sort ?? "latest";
//   const limit = filters.limit ?? 20;

//   const hasCustomDateRange =
//     filters.dateFrom !== undefined || filters.dateTo !== undefined;

//   const dateRangeDays =
//     !hasCustomDateRange &&
//     filters.dateRange !== undefined &&
//     filters.dateRange !== "all"
//       ? Number(filters.dateRange)
//       : null;

//   const timezonResult = await pool.query<{ timezone: string }>(
//     `
//         SELECT timezone
//         FROM user_settings
//         WHERE user_id = $1
//         `,
//     [userId],
//   );

//   const timezone = timezonResult.rows[0]?.timezone ?? "Europe/Warsaw";

//   const cursor = filters.cursor ? decodeCursor(filters.cursor) : null;

//   if (cursor && cursor.sort !== sort) {
//     throw new CursorSortMismatchError(
//       "Cursor does not match the selected sort.",
//     );
//   }

//   let cursorDate: string | null = null;
//   let cursorAmount: string | null = null;
//   let cursorId: string | null = null;

//   if (cursor) {
//     cursorId = cursor.id;

//     if (sort === "latest" || sort === "oldest") {
//       if (!cursor.date || Number.isNaN(Date.parse(cursor.date))) {
//         throw new Error("Invalid transaction cursor.");
//       }

//       cursorDate = cursor.date;
//     } else {
//       if (
//         cursor.amount === undefined ||
//         !Number.isFinite(Number(cursor.amount))
//       ) {
//         throw new Error("Invalid transaction cursor.");
//       }

//       cursorAmount = cursor.amount;
//     }
//   }

//   const sortOptions: Record<TransactionSort, string> = {
//     latest: "date DESC, id DESC",
//     oldest: "date ASC, id ASC",
//     highest: "ABS(amount) DESC, id ASC",
//     lowest: "ABS(amount) ASC, id ASC",
//   };

//   const query = `

//   -- Filtered transactions:

//   WITH filtered_transactions AS (

//     ${transactionSelect}
//     WHERE user_id = $1

//         -- Account filter
//         AND (
//             $2::uuid IS NULL
//             OR account_id = $2
//         )

//         -- Transaction type filter
//         AND (
//             $3 = 'all'
//             OR ($3 = 'income' AND amount > 0)
//             OR ($3 = 'expense' AND amount < 0)
//         )

//         -- Amount filter
//         AND (
//             $4::numeric IS NULL
//             OR ABS(amount) >= $4
//         )

//         AND (
//             $5::numeric IS NULL
//             OR ABS(amount) <= $5
//         )

//         -- Date filters
//         AND (
//             $7::date IS NULL
//             OR (date AT TIME ZONE $6::text)::date >= $7::date
//         )

//         AND (
//             $8::date IS NULL
//             OR (date AT TIME ZONE $6::text)::date <= $8::date
//         )

//         -- Date range filters
//         AND (
//             $9::integer IS NULL
//             OR (date AT TIME ZONE $6::text)::date >=
//             (NOW() AT TIME ZONE $6::text)::date - ($9::integer - 1)
//         )

//         AND (
//             $9::integer IS NULL
//             OR (date AT TIME ZONE $6::text)::date <=
//             (NOW() AT TIME ZONE $6::text)::date
//         )

//         -- Text search
//         AND (
//             $10::text IS NULL
//             OR (
//             id::text ILIKE $10
//             OR title ILIKE $10
//             OR sender_name ILIKE $10
//             OR sender_account_number ILIKE $10
//             OR recipient_name ILIKE $10
//             OR recipient_account_number ILIKE $10
//             OR account_name ILIKE $10
//             OR product_name ILIKE $10
//             OR product_type ILIKE $10
//             OR category_name ILIKE $10
//             OR type ILIKE $10
//             OR currency ILIKE $10
//             OR amount::text ILIKE $10
//             )
//         )
//   ),

//   -- Statistics for all filtrated transactions:

//   summary AS (
//       SELECT
//           COALESCE(SUM(amount), 0)::float8 AS balance,

//           COALESCE(SUM(amount) FILTER (WHERE amount > 0), 0)::float8 AS incomes,

//           COALESCE(SUM(ABS(amount)) FILTER (WHERE amount < 0), 0)::float8 AS expenses,

//           MAX(ABS(amount))::float8 AS "largestTransaction",

//           MIN(ABS(amount))::float8 AS "smallestTransaction",

//           COUNT(*)::integer AS "transactionsCount"
//       FROM filtered_transactions
//   )

//   -- Transaction for the requested page with pagination:

//   paginated_transactions AS (

//       SELECT *
//       FROM filtered_transactions

//       --cursor pagination
//       WHERE (
//           $13::uuid IS NULL
//           OR (
//               $15 = 'latest'
//               AND (date, id) < ($11::timestamptz, $13::uuid)
//           )
//           OR (
//               $15 = 'oldest'
//               AND (date, id) > ($11::timestamptz, $13::uuid)
//           )
//           OR (
//               $15 = 'highest'
//               AND (
//                   ABS(amount) < $12::numeric
//                   OR (
//                       ABS(amount) = $12::numeric
//                       AND id > $13::uuid
//                   )
//               )
//           )
//           OR (
//               $15 = 'lowest'
//               AND (
//                   ABS(amount) > $12::numeric
//                   OR (
//                       ABS(amount) = $12::numeric
//                       AND id > $13::uuid
//                   )
//               )
//           )
//       )
//       ORDER BY ${sortOptions[sort]}
//       LIMIT $14
//   )
//       SELECT
//         paginated_transactions.*,
//         summary.balance,
//         summary.incomes,
//         summary.expenses,
//         summary."largestTransaction",
//         summary."smallestTransactions",
//         summary."transactionsCount"
//       FROM summary
//       LEFT JOIN paginated_transactions ON TRUE
//       ORDER BY ${sortOptions[sort]}
//   `;

//   const values = [
//     userId, // $1
//     filters.accountId ?? null, // $2
//     filters.type ?? "all", // $3
//     filters.amountFrom ?? null, // $4
//     filters.amountTo ?? null, // $5
//     timezone, // $6
//     filters.dateFrom ?? null, // $7
//     filters.dateTo ?? null, // $8
//     dateRangeDays, // $9
//     filters.search ? `%${filters.search}%` : null, // $10
//     cursorDate, // $11
//     cursorAmount, // $12
//     cursorId, // $13
//     limit + 1, // $14
//     sort, // $15
//   ];

//   const result = await pool.query<TransactionRow>(query, values);

//   const hasMore = result.rows.length > limit;

//   const rows = hasMore ? result.rows.slice(0, limit) : result.rows;

//   const transactions = rows.map(mapTransaction);

//   let nextCursor: string | null = null;

//   if (hasMore && rows.length > 0) {
//     const lastTreansaction = rows[rows.length - 1];

//     if (!lastTreansaction) {
//       throw new Error("Transaction is needed to create cursor");
//     }

//     const cursor: TransactionCursor = {
//       id: lastTreansaction?.id,
//       sort,
//     };

//     if (sort === "latest" || sort === "oldest") {
//       cursor.date = lastTreansaction.cursorDate;
//     } else {
//       cursor.amount = lastTreansaction.cursorAmount;
//     }

//     nextCursor = encodeCursor(cursor);
//   }

//   return {
//     transactions,
//     summary,
//     nextCursor,
//     hasMore,
//   };
// }

// export async function findRecentTransactionsByUserId(
//   userId: string,
// ): Promise<Transaction[]> {
//   const result = await pool.query<TransactionRow>(
//     `
//         ${transactionSelect}
//         WHERE user_id = $1
//         ORDER BY date DESC, id DESC
//         LIMIT 6
//     `,
//     [userId],
//   );

//   return result.rows.map(mapTransaction);
// }

import {
  TransactionCursor,
  TransactionQuery,
  TransactionQueryRow,
  TransactionRow,
  TransactionSort,
  TransactionsRepositoryResult,
} from "../types/transactions.types";
import { pool } from "../config/database";

const transactionSelect = `
    SELECT
        id,
        sender_name AS "senderName",
        sender_account_number AS "senderAccountNumber",
        recipient_name AS "recipientName",
        recipient_account_number AS "recipientAccountNumber",
        title,
        type,
        account_id AS "accountId",
        account_name AS "accountName",
        product_id AS "productId",
        product_name AS "productName",
        product_type AS "productType",
        category_id AS "categoryId",
        category_name AS "categoryName",
        amount,
        ABS(amount)::text AS "cursorAmount",
        currency,
        date,
        to_char(
          date AT TIME ZONE 'UTC',
          'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'
        ) AS "cursorDate"
    FROM transactions
    `;

function encodeCursor(cursor: TransactionCursor): string {
  return Buffer.from(JSON.stringify(cursor)).toString("base64url");
}

function decodeCursor(cursor: string): TransactionCursor {
  const cursorBuffer = Buffer.from(cursor, "base64url");
  const cursorJson = cursorBuffer.toString("utf8");
  const parsedCursor: unknown = JSON.parse(cursorJson);

  if (
    typeof parsedCursor !== "object" ||
    parsedCursor === null ||
    !("id" in parsedCursor) ||
    typeof parsedCursor.id !== "string"
  ) {
    throw new Error("Invalid transaction cursor.");
  }

  return parsedCursor as TransactionCursor;
}

export class CursorSortMismatchError extends Error {}

// Find transaction main function

export async function findTransactionsByUserId(
  userId: string,
  filters: TransactionQuery,
): Promise<TransactionsRepositoryResult> {
  const sort: TransactionSort = filters.sort ?? "latest";
  const limit = filters.limit ?? 20;

  const hasCustomDateRange =
    filters.dateFrom !== undefined || filters.dateTo !== undefined;

  const dateRangeDays =
    !hasCustomDateRange &&
    filters.dateRange !== undefined &&
    filters.dateRange !== "all"
      ? Number(filters.dateRange)
      : null;

  const timezoneResult = await pool.query<{ timezone: string }>(
    `
      SELECT timezone
      FROM user_settings
      WHERE user_id = $1
    `,
    [userId],
  );

  const timezone = timezoneResult.rows[0]?.timezone ?? "Europe/Warsaw";

  const cursor = filters.cursor ? decodeCursor(filters.cursor) : null;

  if (cursor && cursor.sort !== sort) {
    throw new CursorSortMismatchError(
      "Cursor does not match the selected sort.",
    );
  }

  let cursorDate: string | null = null;
  let cursorAmount: string | null = null;
  let cursorId: string | null = null;

  if (cursor) {
    cursorId = cursor.id;

    if (sort === "latest" || sort === "oldest") {
      if (!cursor.date || Number.isNaN(Date.parse(cursor.date))) {
        throw new Error("Invalid transaction cursor.");
      }

      cursorDate = cursor.date;
    } else {
      if (
        cursor.amount === undefined ||
        !Number.isFinite(Number(cursor.amount))
      ) {
        throw new Error("Invalid transaction cursor.");
      }

      cursorAmount = cursor.amount;
    }
  }

  const sortOptions: Record<TransactionSort, string> = {
    latest: "date DESC, id DESC",
    oldest: "date ASC, id ASC",
    highest: "ABS(amount) DESC, id ASC",
    lowest: "ABS(amount) ASC, id ASC",
  };

  const query = `
    -- Filtered transactions:
    WITH filtered_transactions AS (
      ${transactionSelect}
      WHERE user_id = $1

        -- Account filter
        AND (
          $2::uuid IS NULL
          OR account_id = $2
        )

        -- Transaction type filter
        AND (
          $3 = 'all'
          OR ($3 = 'income' AND amount > 0)
          OR ($3 = 'expense' AND amount < 0)
        )

        -- Amount filter
        AND (
          $4::numeric IS NULL
          OR ABS(amount) >= $4
        )

        AND (
          $5::numeric IS NULL
          OR ABS(amount) <= $5
        )

        -- Date filters
        AND (
          $7::date IS NULL
          OR (date AT TIME ZONE $6::text)::date >= $7::date
        )

        AND (
          $8::date IS NULL
          OR (date AT TIME ZONE $6::text)::date <= $8::date
        )

        -- Date range filters
        AND (
          $9::integer IS NULL
          OR (date AT TIME ZONE $6::text)::date >=
            (NOW() AT TIME ZONE $6::text)::date - ($9::integer - 1)
        )

        AND (
          $9::integer IS NULL
          OR (date AT TIME ZONE $6::text)::date <=
            (NOW() AT TIME ZONE $6::text)::date
        )

        -- Text search
        AND (
          $10::text IS NULL
          OR (
            id::text ILIKE $10
            OR title ILIKE $10
            OR sender_name ILIKE $10
            OR sender_account_number ILIKE $10
            OR recipient_name ILIKE $10
            OR recipient_account_number ILIKE $10
            OR account_name ILIKE $10
            OR product_name ILIKE $10
            OR product_type ILIKE $10
            OR category_name ILIKE $10
            OR type ILIKE $10
            OR currency ILIKE $10
            OR amount::text ILIKE $10
          )
        )
    ),

    -- Statistics for all filtered transactions:
    summary AS (
      SELECT
        COALESCE(SUM(amount), 0)::float8 AS balance,
        COALESCE(
          SUM(amount) FILTER (WHERE amount > 0),
          0
        )::float8 AS incomes,
        COALESCE(
          SUM(ABS(amount)) FILTER (WHERE amount < 0),
          0
        )::float8 AS expenses,
        MAX(ABS(amount))::float8 AS "largestTransaction",
        MIN(ABS(amount))::float8 AS "smallestTransaction",
        COUNT(*)::integer AS "transactionsCount"
      FROM filtered_transactions
    ),

    -- Transactions for the requested page:
    paginated_transactions AS (
      SELECT *
      FROM filtered_transactions

      -- Cursor pagination
      WHERE (
        $13::uuid IS NULL
        OR (
          $15 = 'latest'
          AND (date, id) < ($11::timestamptz, $13::uuid)
        )
        OR (
          $15 = 'oldest'
          AND (date, id) > ($11::timestamptz, $13::uuid)
        )
        OR (
          $15 = 'highest'
          AND (
            ABS(amount) < $12::numeric
            OR (
              ABS(amount) = $12::numeric
              AND id > $13::uuid
            )
          )
        )
        OR (
          $15 = 'lowest'
          AND (
            ABS(amount) > $12::numeric
            OR (
              ABS(amount) = $12::numeric
              AND id > $13::uuid
            )
          )
        )
      )
      ORDER BY ${sortOptions[sort]}
      LIMIT $14
    )

    SELECT
      paginated_transactions.*,
      summary.balance,
      summary.incomes,
      summary.expenses,
      summary."largestTransaction",
      summary."smallestTransaction",
      summary."transactionsCount"
    FROM summary
    LEFT JOIN paginated_transactions ON TRUE
    ORDER BY ${sortOptions[sort]}
  `;

  const values = [
    userId, // $1
    filters.accountId ?? null, // $2
    filters.type ?? "all", // $3
    filters.amountFrom ?? null, // $4
    filters.amountTo ?? null, // $5
    timezone, // $6
    filters.dateFrom ?? null, // $7
    filters.dateTo ?? null, // $8
    dateRangeDays, // $9
    filters.search ? `%${filters.search}%` : null, // $10
    cursorDate, // $11
    cursorAmount, // $12
    cursorId, // $13
    limit + 1, // $14
    sort, // $15
  ];

  const result = await pool.query<TransactionQueryRow>(query, values);

  const transactionRows = result.rows.filter((row) => row.id !== null);

  const hasMore = transactionRows.length > limit;

  const rows = hasMore
    ? transactionRows.slice(0, limit)
    : transactionRows.length > 0
      ? transactionRows
      : result.rows;

  let nextCursor: string | null = null;

  if (hasMore && rows.length > 0) {
    const lastTransaction = rows[rows.length - 1];

    if (!lastTransaction || lastTransaction.id === null) {
      throw new Error("Transaction is needed to create cursor.");
    }

    const nextCursorData: TransactionCursor = {
      id: lastTransaction.id,
      sort,
    };

    if (sort === "latest" || sort === "oldest") {
      nextCursorData.date = lastTransaction.cursorDate;
    } else {
      nextCursorData.amount = lastTransaction.cursorAmount;
    }

    nextCursor = encodeCursor(nextCursorData);
  }

  return {
    rows,
    nextCursor,
    hasMore,
  };
}

// Find recent transactions function

export async function findRecentTransactionsByUserId(
  userId: string,
): Promise<TransactionRow[]> {
  const result = await pool.query<TransactionRow>(
    `
      ${transactionSelect}
      WHERE user_id = $1
      ORDER BY date DESC, id DESC
      LIMIT 6
    `,
    [userId],
  );

  return result.rows;
}
