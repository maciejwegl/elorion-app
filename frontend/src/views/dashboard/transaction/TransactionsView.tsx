import "./transactions-view.css";
import "../../../components/shared/dropdown/dropdown.css";
import { TransactionsSummary } from "./components/TransactionsSummary";
import { TransactionFilters } from "./components/TransactionFilters";
import { TransactionsList } from "./components/TransactionsList";
import { useTransactions } from "../../../hooks/useTransactions";
import { useUserMe } from "../../../hooks/useUserMe";
import { useEffect, useState } from "react";
import type { TransactionQuery } from "../../../types/transaction-types";
import { useAccounts } from "../../../hooks/useAccounts";

export function TransactionsView() {
  const [params, setParams] = useState<TransactionQuery>({
    type: "all",
    dateRange: "all",
    sort: "latest",
    limit: 20,
  });

  const [searchInput, setSearchInput] = useState(params.search ?? "");

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setParams((prevParams) => {
        const search = searchInput.trim() || undefined;

        if ((prevParams.search ?? "") === search) {
          return prevParams;
        }

        return {
          ...prevParams,
          search,
          cursor: undefined,
        };
      });
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchInput]);

  function handleParamsChange(updates: Partial<TransactionQuery>) {
    setParams((prevParams) => ({
      ...prevParams,
      ...updates,
      cursor: undefined,
    }));
  }

  const {
    data: transactionsData,
    dataUpdatedAt,
    isLoading: isTransactionsLoading,
    isError: isTransactionsError,
    isFetching: isTransactionsFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useTransactions(params);

  const {
    data: userMe,
    isLoading: isUserMeLoading,
    isError: isUserMeError,
  } = useUserMe();

  const { data: accounts } = useAccounts();

  function clearSearch() {
    setSearchInput("");
  }

  const transactions =
    transactionsData?.pages.flatMap((page) => page.transactions) ?? [];

  return (
    <section className="view transactions-view" id="transactions-view">
      <div className="container">
        {/* Transactions summary with balance, incomes & expenses */}
        <TransactionsSummary params={params} />

        {/* FILTER PANEL */}
        <TransactionFilters
          accounts={accounts ?? []}
          params={params}
          onParamsChange={handleParamsChange}
          clearSearch={clearSearch}
        />

        {/* TRANSACTIONS LIST  */}
        <TransactionsList
          transactions={transactions}
          locale={userMe?.locale ?? "pl-PL"}
          currency={userMe?.currency ?? "PLN"}
          timezone={userMe?.timezone ?? "Europe/Warsaw"}
          dataUpdatedAt={dataUpdatedAt}
          isLoading={isTransactionsLoading || isUserMeLoading}
          isError={isTransactionsError || isUserMeError}
          isFetching={isTransactionsFetching}
          fetchNextPage={fetchNextPage}
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          sort={params.sort}
          onSortChange={(sort) => handleParamsChange({ sort })}
          search={searchInput}
          onSearchChange={setSearchInput}
        />
      </div>
    </section>
  );
}
