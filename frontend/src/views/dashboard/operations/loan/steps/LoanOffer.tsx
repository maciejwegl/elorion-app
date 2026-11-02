import "../loan-view.css";
import "./loan-offer.css";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

export function LoanOffer() {
  const navigate = useNavigate();
  const [consentOffer, setConsentOffer] = useState<boolean>(false);
  const [consentRisk, setConsentRisk] = useState<boolean>(false);
  const [consentError, setConsentError] = useState<string>("");

  const isConfirmed = consentOffer && consentRisk;

  function handleConfigureLoan() {
    if (!consentOffer || !consentRisk) {
      setConsentError("Please accept both declarations to continue.");
      return;
    }

    setConsentError("");
    navigate("../form");
  }

  return (
    <div className="loan card card-glass" id="loan-offer-card">
      <header className="view-header">
        <div className="heading-wrapper">
          <h2 className="section-heading">Quick Online Loan</h2>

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
          Review your personalized credit offer and key statutory disclosures
          before configuring loan terms.
        </p>
      </header>

      {/* Minimalist Clean Hero Limit Card */}
      <div className="loan-hero-card">
        <div className="hero-card-header">
          <span className="hero-label">Pre-Approved Credit Limit</span>
          <span className="hero-badge">Instant Disbursement</span>
        </div>
        <div className="hero-amount-wrapper">
          <strong className="hero-amount-text" id="loan-max-amount"></strong>
        </div>
      </div>

      {/*  Offer Details */}
      <div className="offer-specs-grid">
        <div className="offer-spec-item">
          <span className="spec-label">Available Amount</span>
          <strong className="spec-value" id="offer-amount-range"></strong>
        </div>

        <div className="offer-spec-item">
          <span className="spec-label">Tenure Range</span>
          <strong className="spec-value" id="offer-installments-range"></strong>
        </div>

        <div className="offer-spec-item">
          <span className="spec-label">
            APRC (RRSO)<sup>1</sup>
          </span>
          <strong
            className="spec-value spec-highlight"
            id="offer-rrso-val"
          ></strong>
        </div>

        <div className="offer-spec-item">
          <span className="spec-label">Interest Rates</span>
          <strong className="spec-value" id="offer-rates-val"></strong>
        </div>
      </div>
      <p className="loan-disclaimer">
        <sup>1</sup>For illustrative purposes only. This does not constitute a
        credit offer.
      </p>

      {/* Risk & Disclosure Block */}
      <div className="banking-risk-notice">
        <div className="risk-notice-header">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <strong>Statutory Risk Warning & Terms</strong>
        </div>
        <p className="risk-notice-text">
          Borrowing involves financial risk. Variable-rate loans are linked to
          market benchmarks (WIBOR 3M), which may increase your monthly
          obligations. Credit decision depends on your positive creditworthiness
          check.
        </p>
      </div>

      {/* Step 1 Pre-Application Declarations */}
      <div className="form-group consents-group offer-consents">
        <span className="label">Pre-Application Declarations</span>

        <label className="custom-checkbox-container">
          <input
            type="checkbox"
            id="consent-offer-terms"
            className="step1-consent-check"
            checked={consentOffer}
            onChange={(e) => setConsentOffer(e.target.checked)}
            required
          />
          <span className="checkbox-checkmark"></span>
          <span className="checkbox-label-text">
            I confirm that I have reviewed the pre-approved credit offer terms
            and key financing disclosures.
          </span>
        </label>

        <label className="custom-checkbox-container">
          <input
            type="checkbox"
            id="consent-risk-notice"
            className="step1-consent-check"
            checked={consentRisk}
            onChange={(e) => setConsentRisk(e.target.checked)}
            required
          />
          <span className="checkbox-checkmark"></span>
          <span className="checkbox-label-text">
            I acknowledge the statutory risk disclosures regarding interest rate
            changes and credit assessments.
          </span>
        </label>
        <span className="error-msg" data-loan-error="offer-consents">
          {consentError}
        </span>
      </div>

      {/* PRCESS ERRORS */}
      <div
        className="error-msg loan-process-error"
        data-loan-process-error="offer"
        role="alert"
        aria-live="polite"
        hidden
      ></div>

      {/* Step 1 Action Button */}
      <div className="form-actions">
        <button
          type="button"
          className="operation-btn operation-btn--next"
          id="btn-configure-loan"
          data-operation="loan"
          data-operation-step="form"
          onClick={handleConfigureLoan}
          disabled={!isConfirmed}
        >
          <span>Configure Loan</span>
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
    </div>
  );
}
