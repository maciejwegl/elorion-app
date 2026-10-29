import "./transfer-result.css";

export function TransferResult() {
  return (
    <div className="transfer-step">
      <div className="card card-glass operations-result-card">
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

        <div className="operations-spinner hidden" aria-hidden="true"></div>

        <div className="operations-result-icon hidden" aria-hidden="true"></div>

        <header className="operations-result-header">
          <h2></h2>

          {/* <p aria-live="polite"></p> */}
        </header>

        <div className="operation-btn-wrapper hidden">
          <button type="button" className="operation-btn operation-btn--next">
            New transfer
          </button>
        </div>
      </div>
    </div>
  );
}
