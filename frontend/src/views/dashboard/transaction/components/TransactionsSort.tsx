import { SimpleDropdown } from "../../../../components/shared/dropdown/simple-dropdown/SimpleDropdown";
import { useState, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCaretDown } from "@fortawesome/free-solid-svg-icons";

type SortType = "latest" | "oldest" | "lowest" | "highest";

type SortOption<OptionValue extends string> = {
  value: OptionValue;
  label: string;
  icon?: ReactNode;
};

const SORT_OPTIONS: SortOption<SortType>[] = [
  {
    value: "latest",
    label: "Latest",
    icon: (
      <>
        <path d="m3 16 4 4 4-4" />
        <path d="M7 20V4" />
        <path d="M20 8h-5" />
        <path d="M15 10V6.5a2.5 2.5 0 0 1 5 0V10" />
        <path d="M15 14h5l-5 6h5" />
      </>
    ),
  },
  {
    value: "oldest",
    label: "Oldest",
    icon: (
      <>
        <path d="m3 16 4 4 4-4" />
        <path d="M7 4v16" />
        <path d="M15 4h5l-5 6h5" />
        <path d="M15 20v-3.5a2.5 2.5 0 0 1 5 0V20" />
        <path d="M20 18h-5" />
      </>
    ),
  },
  {
    value: "highest",
    label: "Highest",
    icon: (
      <>
        <path d="m3 16 4 4 4-4" />
        <path d="M7 20V4" />
        <path d="M17 10V4h-2" />
        <path d="M15 10h4" />
        <rect x="15" y="14" width="4" height="6" ry="2" />
      </>
    ),
  },
  {
    value: "lowest",
    label: "Lowest",
    icon: (
      <>
        <path d="m3 16 4 4 4-4" />
        <path d="M7 20V4" />
        <rect x="15" y="4" width="4" height="6" ry="2" />
        <path d="M17 20v-6h-2" />
        <path d="M15 20h4" />
      </>
    ),
  },
];

export function TransactionsSort() {
  const [sort, setSort] = useState<SortType>("latest");
  const currentLabel = SORT_OPTIONS.find(
    (option) => option.value === sort,
  )?.label;

  return (
    <div className="dropdown-wrapper">
      <SimpleDropdown
        className="sort-dropdown"
        options={SORT_OPTIONS}
        onSelect={setSort}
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
