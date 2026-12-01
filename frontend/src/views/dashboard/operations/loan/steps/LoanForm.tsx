import { useState } from "react";
import { SegmentedControls } from "../../../../../components/shared/segmented-controls/SegmentedControls";
import type {
  InterestRateType,
  SegmentedControlOption,
} from "../../../../../components/shared/segmented-controls/SegmentedControls";
import "../loan-view.css";
import "./loan-form.css";
import { Link } from "react-router-dom";
import { AccountDropdown } from "../../../../../components/shared/dropdown/account-dropdown/AccountDropdown";
import { useAccounts } from "../../../../../hooks/useAccounts";
import { useUserMe } from "../../../../../hooks/useUserMe";

const interestRateTypeOptions: SegmentedControlOption<InterestRateType>[] = [
  {
    value: "fixed",
    content: (
      <div className="button-content">
        <div className="button-tittle-wrapper">
          <span className="icon-wrapper">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <path d="M7 12h10" />
            </svg>
          </span>
          <span className="button-title">Fixed Rate</span>
        </div>

        <span className="button-description" id="fixed-btn-description">
          11.99% APR | Guaranteed monthly installment
        </span>
      </div>
    ),
  },
  {
    value: "variable",
    content: (
      <div className="button-content">
        <div className="button-tittle-wrapper">
          <span className="icon-wrapper">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 3v18h18" />
              <path d="m19 9-5 5-4-4-3 3" />
            </svg>
          </span>
          <span className="button-title">Variable Rate</span>
        </div>
        <span className="button-description" id="variable-btn-description">
          9.49% APR + WIBOR 3M | Market-adjusted rate
        </span>
      </div>
    ),
  },
];

export function LoanForm() {
  const [interestRateType, setInterestRateType] =
    useState<InterestRateType>("fixed");
  const [accountId, setAccountId] = useState<string | null>(null);

  const {
    data: userMe,
    isLoading: isUserMeLoading,
    isError: isUserMeError,
  } = useUserMe();

  const {
    data: accounts,
    isLoading: isAccountsLoading,
    isError: isAccountsError,
  } = useAccounts();

  const availableAccounts = accounts ?? [];
  const locale = userMe?.locale ?? "pl-PL";
  const currency = userMe?.currency ?? "PLN";

  const account =
    availableAccounts?.find((acc) => acc.id === accountId) ?? null;
  const accountToShow = availableAccounts?.filter(
    (acc) => acc.id !== accountId,
  );

  if (accounts?.length && accountId === null) {
    const primary = accounts.find((acc) => acc.isPrimary) ?? accounts[0];

    if (primary) {
      setAccountId(primary.id);
    }
  }

  function selectAccount(selectedAccountId: string) {
    setAccountId(selectedAccountId);
  }

  const isLoading = isAccountsLoading || isUserMeLoading;

  return (
    <div className="loan card card-glass" id="loan-form-card">
      <header className="view-header">
        <div className="heading-wrapper">
          <h2 className="section-heading">Configure Loan Parameters</h2>

          <Link
            className="btn-close"
            to="/app/home"
            aria-label="Close loan view"
          >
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
              className="lucide lucide-x preview-icon"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </Link>
        </div>

        <p className="header-text">
          Adjust your desired loan amount, tenure, repayment schedule, and
          select loan purpose.
        </p>
      </header>

      {isLoading && <div className="operations-spinner"></div>}

      {isAccountsError && <div>Could not load accounts.</div>}

      {isUserMeError && <div role="alert">Could not load user data.</div>}

      <form className="operation-form" id="loan-form">
        {/* Payout Target Account & Loan Purpose Grid */}
        <div className="form-group">
          {/* Payout Target Account */}
          <div className="input-field">
            <span className="label">Deposit Funds To</span>
            <AccountDropdown
              accounts={accountToShow}
              selectedAccount={account}
              onSelect={selectAccount}
              locale={locale}
              currency={currency}
            />
            <span className="error-msg" data-loan-error="account"></span>
          </div>

          {/* Loan Purpose Selection */}
          <div className="input-field">
            <label className="label" htmlFor="loan-purpose-select">
              Loan Purpose
            </label>
            <select
              id="loan-purpose-select"
              className="input custom-native-select"
              defaultValue=""
              data-loan-field="purpose"
            >
              <option value="" disabled>
                Choose purpose..
              </option>
            </select>

            <span className="error-msg" data-loan-error="purpose"></span>
          </div>
        </div>

        {/* Loan Amount Configuration */}
        <div className="form-group">
          <div className="input-field">
            <label className="label" htmlFor="loan-amount-input">
              Loan Amount
            </label>

            <div className="amount-card-box">
              <div className="amount-input-container">
                <input
                  type="text"
                  id="loan-amount-input"
                  className="amount-input-centered"
                  autoComplete="off"
                  name="loan-amount"
                  data-loan-field="amount"
                  defaultValue=""
                />
              </div>

              {/* Range Slider for Amount */}
              <div className="range-slider-wrapper">
                <input
                  type="range"
                  id="loan-amount-range"
                  className="range-slider"
                  defaultValue=""
                />
                <div className="range-labels">
                  <span id="loan-amount-min"></span>
                  <span id="loan-amount-max"></span>
                </div>
              </div>

              <div className="adds-wrapper">
                <div className="quick-amounts-inside">
                  <button
                    type="button"
                    className="btn-quick-amount"
                    data-loan-quick="3000"
                  >
                    3 000 PLN
                  </button>
                  <button
                    type="button"
                    className="btn-quick-amount"
                    data-loan-quick="5000"
                  >
                    5 000 PLN
                  </button>
                  <button
                    type="button"
                    className="btn-quick-amount"
                    data-loan-quick="10000"
                  >
                    10 000 PLN
                  </button>
                </div>
              </div>
            </div>
            <span
              className="error-msg"
              id="loan-amount-error"
              data-loan-error="amount"
            ></span>
          </div>
        </div>

        {/* Repayment Schedule Configuration Grid */}
        <div className="form-group form-group-grid">
          {/* Repayment Tenure / Installments */}
          <div className="input-field">
            <label className="label" htmlFor="loan-installments-range">
              Repayment Tenure:
              <strong id="installments-value"></strong>
            </label>
            <div className="slider-box">
              <input
                type="range"
                id="loan-installments-range"
                className="range-slider"
                defaultValue=""
                data-loan-field="installments"
              />
              <div className="range-labels">
                <span id="loan-installments-min"></span>
                <span id="loan-installments-max"></span>
              </div>
            </div>
          </div>

          {/* Preferred Repayment Day */}
          <div className="input-field">
            <label className="label" htmlFor="loan-repayment-day">
              Monthly Due Date
            </label>
            <select
              id="loan-repayment-day"
              className="input custom-native-select"
              defaultValue="10"
              data-loan-field="repayment-day"
            >
              <option value="1">1st day of the month</option>
              <option value="10">10th day of the month</option>
              <option value="15">15th day of the month</option>
              <option value="25">25th day of the month</option>
            </select>
          </div>
        </div>

        {/* Interest Rate Type Selection */}
        <div className="form-group">
          <span className="label">Interest Rate Structure</span>
          <SegmentedControls
            ariaLabel="Interest rate type"
            value={interestRateType}
            options={interestRateTypeOptions}
            onChange={setInterestRateType}
            className="loan-segmented"
          />
        </div>

        {/* Real-Time Calculation Summary Card */}
        <div className="loan-calculation-card" id="loan-calc-container">
          <div className="calc-row main-metric">
            <span>Estimated Monthly Payment</span>
            <strong id="calc-monthly-payment"></strong>
          </div>
          <div className="calc-divider"></div>
          <div className="calc-grid">
            <div>
              <span className="calc-label">Total Amount Payable</span>
              <span className="calc-val" id="calc-total-payable"></span>
            </div>
            <div>
              <span className="calc-label">Total Borrowing Cost</span>
              <span className="calc-val" id="calc-total-borrowing"></span>
            </div>
            <div>
              <span className="calc-label">
                RRSO<sup>1</sup>
              </span>
              <span className="calc-val" id="calc-rrso"></span>
            </div>
          </div>
        </div>
        <p className="loan-disclaimer">
          <sup>1</sup>For illustrative purposes only. This does not constitute a
          credit offer.
        </p>

        {/* PRECESS ERRORS */}

        <div
          className="error-msg loan-process-error"
          data-loan-process-error="form"
          role="alert"
          aria-live="polite"
          hidden
        ></div>

        {/* Form Actions Step 2 */}
        <div className="form-actions form-actions-between">
          <Link className="operation-btn operation-btn--back" to="../offer">
            Back to Offer
          </Link>

          <button
            type="submit"
            className="operation-btn operation-btn--next"
            id="btn-submit-loan"
          >
            <span>Review Summary</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
