import { TransactionsSearch } from "./TransactionsSearch";
import { TransactionsSort } from "./TransactionsSort";

export function TransactionsToolbar() {
  return (
    <div className="toolbar">
      <TransactionsSearch />
      <TransactionsSort />
    </div>
  );
}
