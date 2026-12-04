import type {
  DateRange,
  SegmentedControlOption,
  TransactionType,
} from "../../../../components/shared/segmented-controls/SegmentedControls";
import "./transaction-filters.css";
import { useEffect, useState } from "react";
import { SegmentedControls } from "../../../../components/shared/segmented-controls/SegmentedControls";
import { useIsDesktop } from "../../../../hooks/useIsDesktop";
import type { TransactionQuery } from "../../../../types/transaction-types";
import type { Account } from "../../../../types/products-types";

const transactionTypeOptions: SegmentedControlOption<TransactionType>[] = [
  {
    value: "all",
    content: <>all</>,
  },
  {
    value: "income",
    content: <>incomes</>,
  },
  {
    value: "expense",
    content: <>expenses</>,
  },
];

const dateRangeOptions: SegmentedControlOption<DateRange>[] = [
  {
    value: "14",
    content: <>14 days</>,
  },
  {
    value: "30",
    content: <>30 days</>,
  },
  {
    value: "all",
    content: <>all</>,
  },
];

interface TransactionFiltersProps {
  accounts: Account[];
  params: TransactionQuery;
  onParamsChange: (updates: Partial<TransactionQuery>) => void;
  clearSearch: () => void;
}

type CustomDateRangeDraft = {
  dateFrom: string;
  dateTo: string;
};

export function TransactionFilters({
  accounts,
  params,
  onParamsChange,
  clearSearch,
}: TransactionFiltersProps) {
  const isDesktop = useIsDesktop();
  const [isOpen, setIsOpen] = useState<boolean>(isDesktop);
  const [prevIsDesktop, setPrevIsDesktop] = useState<boolean>(isDesktop);
  const [dateDraft, setDateDraft] = useState<CustomDateRangeDraft>({
    dateFrom: params.dateFrom ?? "",
    dateTo: params.dateTo ?? "",
  });

  if (isDesktop !== prevIsDesktop) {
    setPrevIsDesktop(isDesktop);
    setIsOpen(isDesktop);
  }

  useEffect(() => {
    if (isDesktop) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isDesktop]);

  function toggle() {
    if (isDesktop) return;
    setIsOpen((prevIsOpen) => !prevIsOpen);
  }

  function handleCustomDateChange(
    field: keyof CustomDateRangeDraft,
    value: string,
  ) {
    const nextDraft = { ...dateDraft, [field]: value };
    setDateDraft(nextDraft);

    const dateFrom = nextDraft.dateFrom || undefined;
    const dateTo = nextDraft.dateTo || undefined;

    if (dateFrom && dateTo && dateFrom > dateTo) return;

    onParamsChange({ dateFrom, dateTo });
  }

  const hasActiveFilters =
    params.accountId !== undefined ||
    params.type !== "all" ||
    params.dateRange !== "all" ||
    params.dateFrom !== undefined ||
    params.dateTo !== undefined ||
    params.amountFrom !== undefined ||
    params.amountTo !== undefined ||
    params.search !== undefined ||
    params.sort !== "latest";

  function handleResetFilters() {
    onParamsChange({
      accountId: undefined,
      type: "all",
      dateRange: "all",
      dateFrom: undefined,
      dateTo: undefined,
      amountFrom: undefined,
      amountTo: undefined,
      search: undefined,
      sort: "latest",
    });
    setDateDraft({ dateFrom: "", dateTo: "" });
    clearSearch();
  }

  return (
    <div className="card card-glass filter-panel">
      <div className="container-sm">
        <div className="filter-actions">
          <button
            type="button"
            className="btn-text"
            id="toggle-filters"
            onClick={toggle}
            aria-expanded={isOpen}
          >
            <span id="toggle-filters-label">
              {isOpen ? "Close filters" : "Open filters"}
            </span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#000000"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={isOpen ? "rotated" : ""}
            >
              <path d="M14 6m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
              <path d="M4 6l8 0" />
              <path d="M16 6l4 0" />
              <path d="M8 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
              <path d="M4 12l2 0" />
              <path d="M10 12l10 0" />
              <path d="M17 18m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
              <path d="M4 18l11 0" />
              <path d="M19 18l1 0" />
            </svg>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn-text"
              id="clear-all-filters"
              onClick={() => handleResetFilters()}
            >
              <span>Reset filters</span>
              <span id="filters-number"></span>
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
                className="lucide lucide-x-icon lucide-x"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          )}
        </div>
        <div className={`filters ${isOpen ? "is-open" : ""}`} id="filters">
          <div className="filters-content">
            <div className="filter-field by-account-type col1">
              <div className="select-wrapper">
                <select
                  className="by-account"
                  name="filter-by-account"
                  id="filter-by-account"
                  value={params.accountId ?? ""}
                  onChange={(event) =>
                    onParamsChange({
                      accountId: event.target.value || undefined,
                    })
                  }
                >
                  <option value="">All accounts</option>
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name}
                    </option>
                  ))}
                </select>
                <svg
                  className="select-arrow"
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#607d8b"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 9l6 6l6 -6" />
                </svg>
              </div>
            </div>

            <div className="filter-field by-transaction-type">
              <SegmentedControls
                ariaLabel="Transaction type"
                value={params.type}
                options={transactionTypeOptions}
                onChange={(value) => onParamsChange({ type: value })}
              />
            </div>
            <div className="filter-field by-amount col2">
              <div className="input-field">
                <label htmlFor="amount-from">Amount from</label>
                <input
                  type="number"
                  name="amount-from"
                  id="amount-from"
                  value={params.amountFrom ?? ""}
                  onChange={(event) =>
                    onParamsChange({
                      amountFrom:
                        event.target.value === ""
                          ? undefined
                          : Number(event.target.value),
                    })
                  }
                />
              </div>

              <div className="input-field">
                <label htmlFor="amount-to">Amount to</label>
                <input
                  type="number"
                  name="amount-to"
                  id="amount-to"
                  value={params.amountTo ?? ""}
                  onChange={(event) =>
                    onParamsChange({
                      amountTo:
                        event.target.value === ""
                          ? undefined
                          : Number(event.target.value),
                    })
                  }
                />
              </div>
            </div>
            <div className="filter-field by-date">
              <SegmentedControls
                ariaLabel="Date range"
                value={params.dateRange}
                options={dateRangeOptions}
                onChange={(value) => onParamsChange({ dateRange: value })}
              />
            </div>
            <div className="filter-field by-custom-dates col2">
              <div className="input-field">
                <label htmlFor="date-from">Date from</label>
                <input
                  type="date"
                  name="date-from"
                  id="date-from"
                  value={dateDraft.dateFrom}
                  onChange={(event) =>
                    handleCustomDateChange("dateFrom", event.target.value)
                  }
                />
              </div>
              <div className="input-field">
                <label htmlFor="date-to">Date to</label>
                <input
                  type="date"
                  name="date-to"
                  id="date-to"
                  min={dateDraft.dateFrom || undefined}
                  value={dateDraft.dateTo}
                  onChange={(event) =>
                    handleCustomDateChange("dateTo", event.target.value)
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
