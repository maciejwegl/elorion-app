import "./transactions-view.css";
import "../../../components/shared/dropdown/dropdown.css";
import { TransactionsSummary } from "./components/TransactionsSummary";
import { TransactionFilters } from "./components/TransactionFilters";
import { TransactionsList } from "./components/TransactionsList";
import type { TransactionsData } from "../../../types/transaction-types";
import { useEffect, useState } from "react";
import { fetchTransactions } from "../../../services/accountService";

export function TransactionsView() {
  const [data, setData] = useState<TransactionsData | null>(null);

  useEffect(() => {
    fetchTransactions().then((data) => setData(data));
  }, []);

  if (!data) return null;

  return (
    <section className="view transactions-view" id="transactions-view">
      <div className="container">
        {/* Transactions summary with balance, incomes & expenses */}
        <TransactionsSummary />

        {/* FILTER PANEL */}
        <TransactionFilters />

        {/* TRANSACTIONS LIST  */}
        <TransactionsList
          transactions={data.transactions}
          locale={data.locale}
          currency={data.currency}
          timezone={data.timezone}
          fetchedAt={data.fetchedAt}
        />
      </div>
    </section>
  );
}
