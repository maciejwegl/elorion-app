import { Link } from "react-router-dom";
import "./recent-card.css";
import { formatTransactionDate } from "../../../../utils/dateUtils";
import type {
  TransactionsData,
  Transaction,
} from "../../../../types/transaction-types";
import { useEffect, useState } from "react";
import { fetchTransactions } from "../../../../services/accountService";
import { RecentTransactionRow } from "../components/RecentTransactionRow";
import { groupByDate } from "../../../../utils/groupByDate";
import { OperationsGroup } from "../components/OperationsGroup";

export function RecentCard() {
  const [data, setData] = useState<TransactionsData | null>(null);

  useEffect(() => {
    fetchTransactions()
      .then((data) => setData(data))
      .catch((error: unknown) => {
        console.error("Failed to load transactions data", error);
      });
  }, []);

  const recentTransactions: Transaction[] = data
    ? data.transactions
        .slice()
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5)
    : [];

  const groups = data
    ? groupByDate(recentTransactions, (trx) => trx.date, data.timezone)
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
      {data ? (
        <div className="operations-list" id="recent-list">
          {Object.entries(groups).map(([date, groupTransactions]) => (
            <OperationsGroup
              key={date}
              date={formatTransactionDate(date, data.locale, data.timezone)}
            >
              {groupTransactions.map((transaction) => (
                <RecentTransactionRow
                  key={transaction.id}
                  transaction={transaction}
                  locale={data.locale}
                  currency={data.currency}
                />
              ))}
            </OperationsGroup>
          ))}
        </div>
      ) : (
        <div className="operations-list" id="recent-list">
          Loading transactions…
        </div>
      )}
    </div>
  );
}
