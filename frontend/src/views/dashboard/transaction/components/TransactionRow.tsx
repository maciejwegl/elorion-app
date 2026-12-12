import type { CSSProperties } from "react";
import type { Transaction } from "../../../../types/transaction-types";
import { formatCurrency } from "../../../../utils/formatCurrency";
import { formatHourMinute } from "../../../../utils/dateUtils";
import { getTransactionCategory } from "../../../../utils/transactionCategories";

type TransactionRowProps = {
  isOpenDetails: boolean;
  toggleDetails: (id: string) => void;
  transaction: Transaction;
  locale: string;
  currency: string;
  timezone: string;
};

export function TransactionRow({
  isOpenDetails,
  toggleDetails,
  transaction,
  locale,
  currency,
  timezone,
}: TransactionRowProps) {
  const category = getTransactionCategory(transaction.category?.id ?? "other");

  function handleRowClick() {
    if (window.innerWidth >= 450) return;
    toggleDetails(transaction.id);
  }


  return (
    <div
      className={`transaction-row ${isOpenDetails ? "detailed" : ""}`}
      aria-expanded={isOpenDetails}
      onClick={handleRowClick}
    >
      <div className="transaction-multi">
        <div className="multi-content">
          <span className="counterparty">
            {transaction.amount > 0
              ? transaction.sender.name
              : transaction.recipient.name}
          </span>

          <span className="transaction-title">{transaction.title}</span>

          <span className="transaction-account">
            {transaction.product?.name ?? "-"}
          </span>
        </div>
      </div>

      <div
        className="transaction-category"
        style={{ "--category-color": category.color } as CSSProperties}
      >
        <div className="category-content">
          <span
            className="category-icon"
            dangerouslySetInnerHTML={{ __html: category.svg }}
          />

          <span className="category-name">{category.name}</span>
        </div>
      </div>

      <div className="transaction-double">
        <div className="multi-content">
          <span
            className={`transaction-amount ${transaction.amount > 0 ? "income" : "expense"}`}
          >
            {formatCurrency(transaction.amount, locale, currency)}
          </span>
          <span className="transaction-time">
            {formatHourMinute(transaction.operationAt, locale, timezone)}
          </span>
        </div>
      </div>
      <div className="transaction-toggler">
        <button
          className="transaction-toggle"
          type="button"
          aria-expanded={isOpenDetails}
          onClick={() => toggleDetails(transaction.id)}
          aria-label="Show transaction details"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`toggle-icon ${isOpenDetails ? "rotated" : ""}`}
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
