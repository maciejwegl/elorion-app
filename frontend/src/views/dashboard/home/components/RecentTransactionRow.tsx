import type { Transaction } from "../../../../types/transaction-types";
import { formatCurrency } from "../../../../utils/formatCurrency";
import { getTransactionCategory } from "../../../../utils/transactionCategories";
import type { CSSProperties } from "react";

type RecentTransactionRowProps = {
  transaction: Transaction;
  locale: string;
  currency: string;
};

export function RecentTransactionRow({
  transaction,
  locale,
  currency,
}: RecentTransactionRowProps) {
  const category = getTransactionCategory(transaction.category?.id ?? "other");

  return (
    <div className="operation-row">
      <div className="operation-info">
        <span className="operation-counterparty">
          {transaction.amount > 0
            ? transaction.sender.name
            : transaction.recipient.name}
        </span>

        <span className="operation-title">{transaction.title}</span>
      </div>

      <div className="operation-type">{transaction.type}</div>

      <div className="operation-category">
        <div
          className="operation-category-icon"
          style={{ "--category-color": category.color } as CSSProperties}
          dangerouslySetInnerHTML={{ __html: category.svg }}
        />
      </div>

      <div
        className={`operation-amount ${transaction.amount > 0 ? "income" : "expense"}`}
      >
        {formatCurrency(transaction.amount, locale, currency)}
      </div>
    </div>
  );
}
