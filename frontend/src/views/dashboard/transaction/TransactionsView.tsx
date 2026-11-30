import "./transactions-view.css";
import "../../../components/shared/dropdown/dropdown.css";
import { TransactionsSummary } from "./components/TransactionsSummary";
import { TransactionFilters } from "./components/TransactionFilters";
import { TransactionsList } from "./components/TransactionsList";
import { useTransactions } from "../../../hooks/useTransactions";
import { useUserMe } from "../../../hooks/useUserMe";

export function TransactionsView() {
  const {
    data: transactionsData,
    dataUpdatedAt,
    isLoading: isTransactionsLoading,
    isError: isTransactionsError,
  } = useTransactions({
    type: "all",
    dateRange: "all",
    sort: "latest",
    limit: 20,
  });

  const {
    data: userMe,
    isLoading: isUserMeLoading,
    isError: isUserMeError,
  } = useUserMe();

  const isLoading = isTransactionsLoading || isUserMeLoading;
  const isError = isTransactionsError || isUserMeError;

  if (isLoading) {
    return (
      <section className="view transactions-view" id="transactions-view">
        <div className="container">Loading transactions…</div>
      </section>
    );
  }

  if (isError || !transactionsData || !userMe) {
    return (
      <section className="view transactions-view" id="transactions-view">
        <div className="container">Could not load transactions.</div>
      </section>
    );
  }

  return (
    <section className="view transactions-view" id="transactions-view">
      <div className="container">
        {/* Transactions summary with balance, incomes & expenses */}
        <TransactionsSummary />

        {/* FILTER PANEL */}
        <TransactionFilters />

        {/* TRANSACTIONS LIST  */}
        <TransactionsList
          transactions={transactionsData.pages.flatMap(
            (page) => page.transactions,
          )}
          locale={userMe.locale}
          currency={userMe.currency}
          timezone={userMe.timezone}
          dataUpdatedAt={dataUpdatedAt}
        />
      </div>
    </section>
  );
}
