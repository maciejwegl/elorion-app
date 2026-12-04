import { useTransactions } from "../../../../hooks/useTransactions";
import { useUserMe } from "../../../../hooks/useUserMe";
import type { TransactionQuery } from "../../../../types/transaction-types";
import { formatCurrency } from "../../../../utils/formatCurrency";
import "./transactions-summary.css";

interface TransactionsSummaryProps {
  params: TransactionQuery;
}

export function TransactionsSummary({ params }: TransactionsSummaryProps) {
  const { data, isPending, isError } = useTransactions(params);

  const summary = data?.pages[0]?.summary;

  const { data: userMe } = useUserMe();

  const locale = userMe?.locale ?? "pl-PL";
  const currency = userMe?.currency ?? "PLN";

  if (isPending) {
    return (
      <div className="transactions-message">
        <div className="operations-spinner"></div>
        Your summary is loading...
      </div>
    );
  }

  if (isError) {
    <div className="transactions-message">
      Could not load transactions summary, try again later.
    </div>;
  }

  const incomes = summary?.incomes ?? 0;
  const expenses = summary?.expenses ?? 0;
  const total = incomes + expenses;

  const incomesPercent = total > 0 ? (incomes / total) * 100 : 50;
  const expensesPercent = 100 - incomesPercent;

  return (
    <div className="card card-glass summary" id="transactions-summary">
      <div className="summary-item summary-balance">
        <div className="balance-wrapper">
          <span className="summary-label">Total balance:</span>
          <span className="summary-value" id="summary-balance">
            {formatCurrency(Number(summary?.balance), locale, currency)}
          </span>
        </div>
      </div>
      <div className="summary-item summary-numbers">
        <div className="numbers-incomes">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-corner-right-down-icon lucide-corner-right-down"
          >
            <path d="m10 15 5 5 5-5" />
            <path d="M4 4h7a4 4 0 0 1 4 4v12" />
          </svg>
          <span className="numbers-label">Incomes:</span>
          <span className="numbers-value" id="summary-in">
            {formatCurrency(Number(summary?.incomes), locale, currency)}
          </span>
        </div>
        <div className="numbers-expenses">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-corner-up-right-icon lucide-corner-up-right"
          >
            <path d="m15 14 5-5-5-5" />
            <path d="M4 20v-7a4 4 0 0 1 4-4h12" />
          </svg>
          <span className="numbers-label">Expenses:</span>
          <span className="numbers-value" id="summary-out">
            {formatCurrency(Number(summary?.expenses), locale, currency)}
          </span>
        </div>
      </div>

      {/* Trend */}

      <div className="summary-item summary-trend">
        <div
          className="trend-field incomes"
          style={{ width: `${incomesPercent}%` }}
        ></div>
        <div
          className="trend-field expenses"
          style={{ width: `${expensesPercent}%` }}
        ></div>
      </div>

      {/* Statistics */}

      <div className="summary-item statistics">
        <div className="stat-item transactions-number">
          <span className="stat-icon">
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
              className="lucide lucide-clipboard-list-icon lucide-clipboard-list"
            >
              <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
              <path d="M12 11h4" />
              <path d="M12 16h4" />
              <path d="M8 11h.01" />
              <path d="M8 16h.01" />
            </svg>
          </span>
          <span className="stat-label">Transactions:</span>
          <span className="stat-value" id="transactions-number">
            {summary?.transactionsCount}
          </span>
        </div>

        <div className="stat-item greatest">
          <span className="stat-icon">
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
              className="lucide lucide-trophy-icon lucide-trophy"
            >
              <path d="M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2" />
              <path d="M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2" />
              <path d="M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3" />
              <path d="M4 22h16" />
              <path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z" />
              <path d="M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3" />
            </svg>
          </span>
          <span className="stat-label">Largest:</span>
          <span className="stat-value" id="max-transaction">
            {formatCurrency(
              Number(summary?.largestTransaction),
              locale,
              currency,
            )}
          </span>
        </div>
        <div className="stat-item smallest">
          <span className="stat-icon">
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
              className="lucide lucide-arrow-down-right preview-icon"
            >
              <path d="m7 7 10 10" />
              <path d="M17 7v10H7" />
            </svg>
          </span>
          <span className="stat-label">Lowest:</span>
          <span className="stat-value" id="max-transaction">
            {formatCurrency(
              Number(summary?.smallestTransaction),
              locale,
              currency,
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
