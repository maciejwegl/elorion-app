import "./transaction-filters.css";

export function TransactionFilters() {
  return (
    <div className="card card-glass filter-panel">
      <div className="container-sm">
        <div className="filter-actions">
          <button
            type="button"
            className="btn-text"
            id="toggle-filters"
            aria-expanded="false"
          >
            <span id="toggle-filters-label">Open filters</span>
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
          <button type="button" className="btn-text" id="clear-all-filters">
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
        </div>
        <div className="filters" id="filters">
          <div className="filters-content">
            <div className="filter-field by-account-type col1">
              <div className="select-wrapper">
                <select
                  className="by-account"
                  name="filter-by-account"
                  id="filter-by-account"
                  data-filter-kind="account"
                >
                  <option value="">Primary Account</option>
                  <option value="">DebitCard</option>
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
              <div className="segmented-control">
                <span className="segmented-control__indicator"></span>
                <button
                  className="segmented-control__button is-active"
                  type="button"
                  data-value="all"
                  data-filter-kind="type"
                >
                  All
                </button>

                <button
                  className="segmented-control__button"
                  type="button"
                  data-value="income"
                  data-filter-kind="type"
                >
                  Incomes
                </button>

                <button
                  className="segmented-control__button"
                  type="button"
                  data-value="expense"
                  data-filter-kind="type"
                >
                  Expenses
                </button>
              </div>
            </div>
            <div className="filter-field by-amount col2">
              <div className="input-field">
                <label htmlFor="amount-from">Amount from</label>
                <input
                  type="number"
                  name="amount-from"
                  id="amount-from"
                  data-filter-kind="amountFrom"
                />
              </div>

              <div className="input-field">
                <label htmlFor="amount-to">Amount to</label>
                <input
                  type="number"
                  name="amount-to"
                  id="amount-to"
                  data-filter-kind="amountTo"
                />
              </div>
            </div>
            <div className="filter-field by-date">
              <div className="segmented-control">
                <span className="segmented-control__indicator"></span>
                <button
                  className="segmented-control__button is-active"
                  type="button"
                  data-value="14"
                  data-filter-kind="date"
                >
                  14 days
                </button>

                <button
                  className="segmented-control__button"
                  type="button"
                  data-value="30"
                  data-filter-kind="date"
                >
                  30 days
                </button>

                <button
                  className="segmented-control__button"
                  type="button"
                  data-value="90"
                  data-filter-kind="date"
                >
                  90 days
                </button>
              </div>
            </div>
            <div className="filter-field by-custom-dates col2">
              <div className="input-field">
                <label htmlFor="date-from">Date from</label>
                <input
                  type="date"
                  name="date-from"
                  id="date-from"
                  data-filter-kind="dateFrom"
                />
              </div>
              <div className="input-field">
                <label htmlFor="date-to">Date to</label>
                <input
                  type="date"
                  name="date-to"
                  id="date-to"
                  data-filter-kind="dateTo"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
