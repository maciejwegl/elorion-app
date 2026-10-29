import "./transactions-view.css";
import "../../../components/shared/dropdown/dropdown.css";
import { TransactionsSummary } from "./components/TransactionsSummary";
import { TransactionFilters } from "./components/TransactionFilters";
import { TransactionsList } from "./components/TransactionsList";

export function TransactionsView() {
  return (
    <section className="view transactions-view" id="transactions-view">
      <div className="container">
        {/* Transactions summary with balance, incomes & expenses */}
        <TransactionsSummary />

        {/* FILTER PANEL */}
        <TransactionFilters />

        {/* TRANSACTIONS LIST  */}
        <TransactionsList />
      </div>
    </section>
  );
}
