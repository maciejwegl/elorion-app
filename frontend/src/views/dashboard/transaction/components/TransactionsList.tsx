import "./transactions-list.css";
import { Fragment, type ReactNode } from "react";
import { groupByDate } from "../../../../utils/groupByDate";
import type { Transaction } from "../../../../types/transaction";
import { TransactionRow } from "./TransactionRow";
import { formatTransactionDate } from "../../../../utils/formatters";
import { TransactionDetails } from "./TransactionsDetails";

type SortType = "latest" | "oldest" | "lowest" | "highest";

type SortOption<OptionValue extends string> = {
  value: OptionValue;
  label: string;
  icon: ReactNode;
};

type TransactionsListProps = {
  transactions: Transaction[];
  locale: string;
  currency: string;
  timezone: string;
};

const SORT_OPTIONS: SortOption<SortType>[] = [
  {
    value: "latest",
    label: "Latest",
    icon: (
      <>
        <path d="m3 16 4 4 4-4" />
        <path d="M7 20V4" />
        <path d="M20 8h-5" />
        <path d="M15 10V6.5a2.5 2.5 0 0 1 5 0V10" />
        <path d="M15 14h5l-5 6h5" />
      </>
    ),
  },
  {
    value: "oldest",
    label: "Oldest",
    icon: (
      <>
        <path d="m3 16 4 4 4-4" />
        <path d="M7 4v16" />
        <path d="M15 4h5l-5 6h5" />
        <path d="M15 20v-3.5a2.5 2.5 0 0 1 5 0V20" />
        <path d="M20 18h-5" />
      </>
    ),
  },
  {
    value: "highest",
    label: "Highest",
    icon: (
      <>
        <path d="m3 16 4 4 4-4" />
        <path d="M7 20V4" />
        <path d="M17 10V4h-2" />
        <path d="M15 10h4" />
        <rect x="15" y="14" width="4" height="6" ry="2" />
      </>
    ),
  },
  {
    value: "lowest",
    label: "Lowest",
    icon: (
      <>
        <path d="m3 16 4 4 4-4" />
        <path d="M7 20V4" />
        <rect x="15" y="4" width="4" height="6" ry="2" />
        <path d="M17 20v-6h-2" />
        <path d="M15 20h4" />
      </>
    ),
  },
];

export function TransactionsList({
  transactions,
  locale,
  currency,
  timezone,
}: TransactionsListProps) {
  const groups = groupByDate(transactions, (trx) => trx.date, timezone);

  return (
    <div className="card card-glass transactions">
      <div className="card-header transactions-card-header">
        <div className="heading-wrapper">
          <h4 className="card-heading">Transactions</h4>
          <div className="date-wrapper">
            <span className="current-date-label">As of:</span>
            <span className="current-date">27 August 2027, 11:58</span>
          </div>
        </div>

        <div className="toolbar">
          <div className="search">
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
              className="search-icon lucide lucide-search-icon lucide-search"
            >
              <path d="m21 21-4.34-4.34" />
              <circle cx="11" cy="11" r="8" />
            </svg>

            <input
              className="input-search"
              type="search"
              id="transaction-search"
              name="transaction-search"
              placeholder="Search transactions..."
              autoComplete="off"
            />
          </div>
          <div className="dropdown-wrapper">
            <div className="dropdown sort-dropdown" data-dropdown-type="select">
              <button
                className="dropdown-trigger"
                id="sort-trigger"
                type="button"
                data-value="latest"
                aria-expanded="false"
              >
                <span className="dropdown-label">Latest</span>
                <i className="fa-solid fa-caret-down"></i>
              </button>

              <ul className="dropdown-menu">
                {SORT_OPTIONS.map(({ value, label, icon }) => (
                  <li key={value}>
                    <button
                      className="dropdown-option"
                      type="button"
                      data-value={value}
                    >
                      {label}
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
                      >
                        {icon}
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="transactions-wrapper">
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
                        transaction={transaction}
                        locale={locale}
                        currency={currency}
                        timezone={timezone}
                      />
                      <TransactionDetails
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
      </div>
    </div>
  );
}
