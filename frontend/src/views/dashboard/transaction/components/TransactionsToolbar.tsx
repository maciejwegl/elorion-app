import type { TransactionSort } from "../../../../types/transaction-types";
import { TransactionsSearch } from "./TransactionsSearch";
import { TransactionsSort } from "./TransactionsSort";

interface TransactionsToolbarProps {
  search: string;
  onSearchChange: (search: string) => void;
  sort: TransactionSort;
  onSortChange: (sort: TransactionSort) => void;
}

export function TransactionsToolbar({
  search,
  onSearchChange,
  sort,
  onSortChange,
}: TransactionsToolbarProps) {
  return (
    <div className="toolbar">
      <TransactionsSearch search={search} onSearchChange={onSearchChange} />
      <TransactionsSort sort={sort} onSortChange={onSortChange} />
    </div>
  );
}
