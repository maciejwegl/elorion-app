import "../loan-view.css";
import "./loan-confirmation.css";
import { Link } from "react-router-dom";

export function LoanConfirmation() {
  return (
    <div
      className="loan-step hidden"
      id="loan-confirmation"
      data-loan-view="confirmation"
    >
      <div className="card card-glass">
        <header className="view-header">
          <div className="heading-wrapper">
            <h2 className="section-heading">Confirm Credit Application</h2>

            <Link
              className="btn-close nav-link"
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
            Please verify your customized credit terms and provide statutory
            authorizations to execute the agreement.
          </p>
        </header>

        <div className="transfer-summary" id="loan-summary">
          <div className="summary-row">
            <span className="transfer-summary-label">
              Payout Target Account
            </span>
            <div className="transfer-summary-value">
              <span id="loan-summary-account-name">Primary PLN Account</span>
              <span id="loan-summary-account-number">PL76 1050 ... 8901</span>
            </div>
          </div>

          <div className="summary-row">
            <span className="transfer-summary-label">Loan Purpose</span>
            <span className="transfer-summary-value" id="loan-summary-purpose">
              Personal / Debt Consolidation
            </span>
          </div>

          <div className="summary-row">
            <span className="transfer-summary-label">
              Requested Principal Amount
            </span>
            <span
              className="transfer-summary-value summary-value--amount"
              id="loan-summary-amount"
            >
              5 000,00 PLN
            </span>
          </div>

          <div className="summary-row">
            <span className="transfer-summary-label">Repayment Tenure</span>
            <span
              className="transfer-summary-value"
              id="loan-summary-installments"
            >
              12 months
            </span>
          </div>

          <div className="summary-row">
            <span className="transfer-summary-label">Monthly Installment</span>
            <span
              className="transfer-summary-value"
              id="loan-summary-monthly-payment"
            >
              444,22 PLN
            </span>
          </div>

          <div className="summary-row">
            <span className="transfer-summary-label">
              Annual Percentage Rate of Charge (APRC)
            </span>
            <span className="transfer-summary-value" id="loan-summary-rrso">
              —
            </span>
          </div>

          <div className="summary-row">
            <span className="transfer-summary-label">Total Amount Payable</span>
            <span
              className="transfer-summary-value"
              id="loan-summary-total-payable"
            >
              —
            </span>
          </div>

          <div className="summary-row">
            <span className="transfer-summary-label">Total Cost of Credit</span>
            <span
              className="transfer-summary-value"
              id="loan-summary-total-cost"
            >
              —
            </span>
          </div>

          <div className="summary-row">
            <span className="transfer-summary-label">
              Interest Rate Structure
            </span>
            <span
              className="transfer-summary-value"
              id="loan-summary-interest-type"
            >
              Fixed Rate (11.99%)
            </span>
          </div>

          <div className="summary-row">
            <span className="transfer-summary-label">
              Reference Rate and Margin
            </span>
            <span
              className="transfer-summary-value"
              id="loan-summary-reference-rate"
            >
              —
            </span>
          </div>

          <div className="summary-row">
            <span className="transfer-summary-label">Disbursement Date</span>
            <span
              className="transfer-summary-value"
              id="loan-summary-disbursement-date"
            >
              —
            </span>
          </div>

          <div className="summary-row">
            <span className="transfer-summary-label">First Due Date</span>
            <span
              className="transfer-summary-value"
              id="loan-summary-first-date"
            >
              10.11.2026
            </span>
          </div>
        </div>

        <section
          className="loan-terms-notice"
          aria-labelledby="loan-terms-notice-title"
        >
          <h3 className="loan-terms-notice__title" id="loan-terms-notice-title">
            Important Information About Your Loan
          </h3>

          <div className="loan-terms-notice__items">
            <p className="loan-terms-notice__item">
              <strong>Monthly repayments</strong> – The loan is repaid in equal
              monthly instalments, each consisting of a principal and an
              interest component. The proportion of each component changes over
              the repayment period.
            </p>
            <p className="loan-terms-notice__item">
              <strong>Interest calculation</strong> – Interest is calculated on
              the outstanding principal, taking into account the actual number
              of days between the disbursement date and each repayment date,
              using the Actual/365 Fixed convention.
            </p>
            <p className="loan-terms-notice__item">
              <strong>Fixed or variable interest rate</strong> – With a fixed
              interest rate, the rate remains unchanged in accordance with the
              loan offer. With a variable interest rate, the interest rate may
              change as the reference rate changes, which can affect your
              monthly repayments and the total cost of the loan.
            </p>
            <p className="loan-terms-notice__item">
              <strong>Commission</strong> – If applicable, the commission is
              paid separately and is not added to the loan principal. However,
              it is included in the total cost of credit and the APRC
              calculation.
            </p>
            <p className="loan-terms-notice__item">
              <strong>Repayment dates</strong> – The first repayment is
              scheduled for your selected day of the month, at least 15 days
              after the disbursement date. Subsequent repayments are scheduled
              for the same day in each following month.
            </p>
            <p className="loan-terms-notice__item">
              <strong>Estimated figures</strong> – The amounts shown are
              estimates based on your selected loan parameters and the offer
              terms available at the time of calculation. For variable-rate
              loans, the actual cost may change if the reference rate changes.
            </p>
            <p className="loan-terms-notice__item loan-terms-notice__item--review">
              <strong>Review and acceptance</strong> – Before proceeding, please
              review the loan amount, interest rate, repayment period,
              instalment amount, commission, total amount payable, total
              borrowing cost, APRC and repayment schedule.
            </p>
          </div>
        </section>

        {/* Step 3 Final Binding Consents */}
        <div
          className="form-group consents-group final-consents"
          id="loan-summary-consents"
        >
          <span className="label">
            Statutory Authorizations & Binding Declarations
          </span>

          <label className="custom-checkbox-container">
            <input
              type="checkbox"
              id="consent-bik-check"
              className="step3-consent-check"
              required
            />
            <span className="checkbox-checkmark"></span>
            <span className="checkbox-label-text">
              I acknowledge that the bank will assess my creditworthiness and
              may verify my credit history and payment reliability with the
              Credit Information Bureau (BIK) and relevant credit and economic
              information bureaus, in accordance with applicable law.
            </span>
          </label>

          <label className="custom-checkbox-container">
            <input
              type="checkbox"
              id="consent-final-contract"
              className="step3-consent-check"
              required
            />
            <span className="checkbox-checkmark"></span>
            <span className="checkbox-label-text">
              I confirm that I have received and reviewed the Consumer Credit
              Agreement, the applicable pre-contractual information, and the
              Electronic Execution Terms. I accept the loan terms presented
              above and agree to enter into the Consumer Credit Agreement
              electronically. I understand that selecting “Accept” will conclude
              the agreement and initiate the loan disbursement process.
            </span>
          </label>

          <span className="error-msg" data-loan-error="summary-consents"></span>
        </div>

        <div
          className="error-msg loan-process-error"
          data-loan-process-error="summary"
          role="alert"
          aria-live="polite"
          hidden
        ></div>

        <div className="transfer-confirmation-actions">
          <Link className="operation-btn operation-btn--back" to="../form">
            Edit Parameters
          </Link>

          <button
            type="button"
            className="operation-btn operation-btn--next"
            id="btn-confirm-loan"
            disabled
          >
            Accept & Sign Agreement
          </button>
        </div>
      </div>
    </div>
  );
}
