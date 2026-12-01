import "./transactions-list.css";
import { Fragment } from "react";
import { groupByDate } from "../../../../utils/groupByDate";
import { TransactionRow } from "./TransactionRow";
import {
  formatDateTimeLong,
  formatTransactionDate,
} from "../../../../utils/dateUtils";
import { TransactionDetails } from "./TransactionsDetails";
import { useState } from "react";
import { TransactionsToolbar } from "./TransactionsToolbar";
import type {
  Transaction,
  TransactionSort,
} from "../../../../types/transaction-types";

type TransactionsListProps = {
  transactions: Transaction[];
  locale: string;
  currency: string;
  timezone: string;
  dataUpdatedAt: number;
  isLoading: boolean;
  isError: boolean;
  isFetching: boolean;
  search: string;
  onSearchChange: (search: string) => void;
  sort: TransactionSort;
  onSortChange: (sort: TransactionSort) => void;
};

export function TransactionsList({
  transactions,
  locale,
  currency,
  timezone,
  dataUpdatedAt,
  isLoading,
  isError,
  isFetching,
  search,
  sort,
  onSearchChange,
  onSortChange,
}: TransactionsListProps) {
  const [openTransactionId, setOpenTransactionId] = useState<string | null>(
    null,
  );

  function toggleDetails(id: string) {
    const isOpen = openTransactionId === id;
    setOpenTransactionId(isOpen ? null : id);
  }

  const groups = groupByDate(transactions, (trx) => trx.date, timezone);

  const updatedAt =
    dataUpdatedAt > 0 ? new Date(dataUpdatedAt).toISOString() : null;

  return (
    <div className="card card-glass transactions">
      <div className="card-header transactions-card-header">
        <div className="heading-wrapper">
          <h4 className="card-heading">Transactions</h4>
          <div className="date-wrapper">
            <span className="current-date-label">As of:</span>
            <span className="current-date">
              {updatedAt
                ? formatDateTimeLong(updatedAt, locale, timezone)
                : "-"}
            </span>
          </div>
        </div>

        <TransactionsToolbar
          search={search}
          onSearchChange={onSearchChange}
          sort={sort}
          onSortChange={onSortChange}
        />

        {isFetching && !isLoading && (
          <span className="transactions-updating">Updating…</span>
        )}
      </div>

      <div className="transactions-wrapper">
        {isLoading ? (
          <div className="transactions-message">Loading transactions…</div>
        ) : isError && transactions.length === 0 ? (
          <div className="transactions-message">
            Could not load transactions. Please adjust your filters and try
            again.
          </div>
        ) : transactions.length === 0 ? (
          <div className="transactions-message">No transactions found.</div>
        ) : (
          <div className="transactions-list">
            {/* ==================== DESKTOP / TABLET HEADER ==================== */}

            <div className="transactions-header">
              <span className="th-date">Date</span>
              <span className="th-multi"> Recipient/Sender/Title </span>
              <span className="th-details">Details</span>
              <span className="th-category"> Category </span>
              <span className="th-amount"> Amount </span>
              <span className="th-toggler"></span>
            </div>

            <div id="groups">
              {Object.entries(groups).map(([date, groupTransactions]) => (
                <section className="transaction-group" key={date}>
                  <div className="transaction-date">
                    {formatTransactionDate(date, locale, timezone)}
                  </div>

                  <div className="transaction-list">
                    {groupTransactions.map((transaction) => (
                      <Fragment key={transaction.id}>
                        <TransactionRow
                          isOpenDetails={openTransactionId === transaction.id}
                          toggleDetails={toggleDetails}
                          transaction={transaction}
                          locale={locale}
                          currency={currency}
                          timezone={timezone}
                        />
                        <TransactionDetails
                          isOpenDetails={openTransactionId === transaction.id}
                          transaction={transaction}
                          locale={locale}
                          currency={currency}
                          timezone={timezone}
                        />
                      </Fragment>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
