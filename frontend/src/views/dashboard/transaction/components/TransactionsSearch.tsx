interface TransactionsSearchProps {
  search: string;
  onSearchChange: (search: string) => void;
}

export function TransactionsSearch({
  search,
  onSearchChange,
}: TransactionsSearchProps) {
  return (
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
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />
    </div>
  );
}
