import { SimpleDropdown } from "../../../../components/shared/dropdown/simple-dropdown/SimpleDropdown";
import { type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCaretDown } from "@fortawesome/free-solid-svg-icons";
import type { TransactionSort } from "../../../../types/transaction-types";

type SortOption<OptionValue extends string> = {
  value: OptionValue;
  label: string;
  icon?: ReactNode;
};

interface TransactionsSortProps {
  sort: TransactionSort;
  onSortChange: (sort: TransactionSort) => void;
}

const SORT_OPTIONS: SortOption<TransactionSort>[] = [
  {
    value: "latest",
    label: "Latest",
    icon: (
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
      >
        <path d="m3 16 4 4 4-4" />
        <path d="M7 20V4" />
        <path d="M20 8h-5" />
        <path d="M15 10V6.5a2.5 2.5 0 0 1 5 0V10" />
        <path d="M15 14h5l-5 6h5" />
      </svg>
    ),
  },
  {
    value: "oldest",
    label: "Oldest",
    icon: (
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
      >
        <path d="m3 16 4 4 4-4" />
        <path d="M7 4v16" />
        <path d="M15 4h5l-5 6h5" />
        <path d="M15 20v-3.5a2.5 2.5 0 0 1 5 0V20" />
        <path d="M20 18h-5" />
      </svg>
    ),
  },
  {
    value: "highest",
    label: "Highest",
    icon: (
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
      >
        <path d="m3 16 4 4 4-4" />
        <path d="M7 20V4" />
        <path d="M17 10V4h-2" />
        <path d="M15 10h4" />
        <rect x="15" y="14" width="4" height="6" ry="2" />
      </svg>
    ),
  },
  {
    value: "lowest",
    label: "Lowest",
    icon: (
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
      >
        <path d="m3 16 4 4 4-4" />
        <path d="M7 20V4" />
        <rect x="15" y="4" width="4" height="6" ry="2" />
        <path d="M17 20v-6h-2" />
        <path d="M15 20h4" />
      </svg>
    ),
  },
];

export function TransactionsSort({
  sort,
  onSortChange,
}: TransactionsSortProps) {
  const currentLabel = SORT_OPTIONS.find(
    (option) => option.value === sort,
  )?.label;

  return (
    <div className="dropdown-wrapper">
      <SimpleDropdown
        className="sort-dropdown"
        options={SORT_OPTIONS}
        onSelect={onSortChange}
        trigger={(isOpen) => (
          <>
            <span className="dropdown-label">{currentLabel}</span>
            <span className="dropdown-icon">
              <FontAwesomeIcon
                className={isOpen ? "rotated" : ""}
                icon={faCaretDown}
              />
            </span>
          </>
        )}
      />
    </div>
  );
}
