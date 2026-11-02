import "./transfer-confirmation.css";

export function TransferConfirmation() {
  return (
    <div className="transfer-step transfer-confirmation">
      <div className="card card-glass">
        <header className="view-header">
          <div className="heading-wrapper">
            <h2 className="section-heading">Confirm transfer</h2>

            <button
              className="btn-close nav-link"
              type="button"
              aria-label="Close transfer"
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
            </button>
          </div>

          <p className="header-text">
            Please check the transfer details before confirming.
          </p>
        </header>

        <div className="transfer-summary">
          <div className="summary-row">
            <span className="transfer-summary-label">From</span>

            <div className="transfer-summary-value">
              <span></span>
              <span></span>
            </div>
          </div>

          <div className="summary-row">
            <span className="transfer-summary-label">To</span>

            <div className="transfer-summary-value">
              <span></span>
              <span></span>
            </div>
          </div>

          <div className="summary-row">
            <span className="transfer-summary-label">Title</span>

            <span className="transfer-summary-value"></span>
          </div>

          <div className="summary-row">
            <span className="transfer-summary-label">Amount</span>

            <span className="transfer-summary-value summary-value--amount"></span>
          </div>

          <div className="summary-row">
            <span className="transfer-summary-label">Date</span>

            <span className="transfer-summary-value"></span>
          </div>
        </div>

        <div className="transfer-confirmation-actions">
          <button type="button" className="operation-btn operation-btn--back">
            Edit
          </button>

          <button type="button" className="operation-btn operation-btn--next">
            Confirm transfer
          </button>
        </div>
      </div>
    </div>
  );
}
