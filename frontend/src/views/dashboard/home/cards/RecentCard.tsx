import { Link } from "react-router-dom";
import "./recent-card.css";
import { formatTransactionDate } from "../../../../utils/dateUtils";
import { RecentTransactionRow } from "../components/RecentTransactionRow";
import { groupByDate } from "../../../../utils/groupByDate";
import { OperationsGroup } from "../components/OperationsGroup";
import { useRecentTransactions } from "../../../../hooks/useTransactions";
import { useUserMe } from "../../../../hooks/useUserMe";

export function RecentCard() {
  const {
    data: transactions,
    isLoading: isTransactionsLoading,
    isError: isTransactionsError,
  } = useRecentTransactions();

  const {
    data: userMe,
    isLoading: isUserMeLoading,
    isError: isUserMeError,
  } = useUserMe();

  const isLoading = isTransactionsLoading || isUserMeLoading;
  const isError = isTransactionsError || isUserMeError;

  const recentTransactions = transactions
    ? transactions
        .slice()
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5)
    : [];

  const groups = userMe
    ? groupByDate(recentTransactions, (trx) => trx.date, userMe.timezone)
    : {};

  return (
    <div className="card card-glass recent-transactions">
      <div className="card-header">
        <h4 className="card-heading">Recent transactions</h4>
        <Link
          className="btn-card"
          id="view-transactions"
          to="/app/transactions"
        >
          view all
        </Link>
      </div>
      {isLoading ? (
        <div className="operations-list" id="recent-list">
          Loading transactions…
        </div>
      ) : isError ? (
        <div className="operations-list" id="recent-list">
          Could not load transactions.
        </div>
      ) : transactions && userMe ? (
        <div className="operations-list" id="recent-list">
          {Object.entries(groups).map(([date, groupTransactions]) => (
            <OperationsGroup
              key={date}
              date={formatTransactionDate(date, userMe.locale, userMe.timezone)}
            >
              {groupTransactions.map((transaction) => (
                <RecentTransactionRow
                  key={transaction.id}
                  transaction={transaction}
                  locale={userMe.locale}
                  currency={userMe.currency}
                />
              ))}
            </OperationsGroup>
          ))}
        </div>
      ) : null}
    </div>
  );
}
