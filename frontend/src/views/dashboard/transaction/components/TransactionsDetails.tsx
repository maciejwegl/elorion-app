import type { CSSProperties } from "react";
import { getTransactionCategory } from "../../../../utils/transactionCategories";
import type { Transaction } from "../../../../types/transaction-types";
import { formatCurrency } from "../../../../utils/formatCurrency";
import {
  formatHourMinute,
  formatTransactionDate,
} from "../../../../utils/dateUtils";

type TransactionDetailsProps = {
  isOpenDetails: boolean;
  transaction: Transaction;
  locale: string;
  currency: string;
  timezone: string;
};

export function TransactionDetails({
  isOpenDetails,
  transaction,
  locale,
  currency,
  timezone,
}: TransactionDetailsProps) {
  const category = getTransactionCategory(transaction.category?.id ?? "other");

  return (
    <div className={`transaction-details ${isOpenDetails ? "is-open" : ""}`}>
      <div className="details-wrapper">
        <div className="details-content">
          <div className="accounts-details-row">
            <div className="account-data sender-data">
              <span className="name sender-name">
                {transaction.sender.name}
              </span>

              <div className="sender-number">
                <span className="number">
                  {transaction.sender.accountNumber}
                </span>

                <svg
                  className="copy"
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="14" height="14" x="8" y="8" rx="2" />
                  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                </svg>
              </div>
            </div>

            <div className="transaction-direction">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 12l-10 0" />
                <path d="M14 12l-4 4" />
                <path d="M14 12l-4 -4" />
                <path d="M20 4l0 16" />
              </svg>
            </div>

            <div className="account-data recipient-data">
              <span className="name recipient-name">
                {transaction.recipient.name}
              </span>

              <div className="recipient-number">
                <span className="number">
                  {transaction.recipient.accountNumber}
                </span>

                <svg
                  className="copy"
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="14" height="14" x="8" y="8" rx="2" />
                  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                </svg>
              </div>
            </div>
          </div>
          <div className="details-row">
            <div className="detail details-amount">
              <span className="detail-label">Amount:</span>
              <span
                className={`detail-value ${transaction.amount > 0 ? "income" : "expense"}`}
              >
                {formatCurrency(transaction.amount, locale, currency)}
              </span>
            </div>

            <div className="detail transaction-type">
              <span className="detail-label">Transaction type:</span>
              <span className="detail-value">{transaction.type}</span>
            </div>

            <div className="detail transaction-operation-date">
              <span className="detail-label">Operation date:</span>
              <span className="detail-value">
                {formatTransactionDate(transaction.date, locale, timezone)}
              </span>
            </div>

            <div className="detail transaction-operation-time">
              <span className="detail-label">Operation time:</span>
              <span className="detail-value">
                {formatHourMinute(transaction.operationAt, locale, timezone)}
              </span>
            </div>

            <div className="detail transaction-id">
              <span className="detail-label">Transaction ID:</span>
              <span className="detail-value">{transaction.id}</span>
            </div>

            <div className="detail transaction-detail-category">
              <span className="detail-label">Category:</span>

              <span
                className="detail-icon"
                style={{ "--category-color": category.color } as CSSProperties}
                dangerouslySetInnerHTML={{ __html: category.svg }}
              />

              <span
                className="detail-value"
                style={{ "--category-color": category.color } as CSSProperties}
              >
                {category.name}
              </span>
            </div>
          </div>

          <div className="details-actions">
            <button type="button" className="btn-outline">
              get confirmation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
