import "../loan-view.css";
import "./loan-result.css";
import { Link } from "react-router-dom";

export function LoanResult() {
  return (
    <div className="loan-step hidden" id="loan-result" data-loan-view="result">
      <div className="card card-glass operations-result-card">
        <div
          id="loan-spinner"
          className="operations-spinner hidden"
          aria-hidden="true"
        ></div>

        <div
          id="loan-result-icon"
          className="operations-result-icon hidden"
          aria-hidden="true"
        ></div>

        <header className="operations-result-header">
          <h2 id="loan-message">Evaluating credit decision...</h2>
        </header>

        <div
          className="error-msg loan-process-error"
          data-loan-process-error="result"
          role="alert"
          aria-live="polite"
          hidden
        ></div>

        <div id="loan-result-actions" className="operation-btn-wrapper hidden">
          <Link className="operation-btn operation-btn--next" to="/app/home">
            Return to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
