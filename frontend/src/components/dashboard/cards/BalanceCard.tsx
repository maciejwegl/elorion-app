import "./balance-card.css";

export function BalanceCard() {
  return (
    <div className="main-card account-overview">
      <div className="account">
        <span className="balance-text">Total balance</span>
        <span className="balance" id="balance">
          8455,40 PLN
        </span>
      </div>

      <div className="account-details">
        <div className="type">
          <h3 className="account-name" id="primary-account-name">
            EuroBest Account
          </h3>
          <span className="account-type">primary account</span>
        </div>
        <div className="number">
          <span className="account-number" id="primary-account-number"></span>
          <button
            type="button"
            className="copy-number"
            id="copy-primary-number"
            data-account-id="primary-account"
            aria-label="Copy account number"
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
              className="copy-icon lucide lucide-sticky-notes-icon lucide-sticky-notes"
              aria-hidden="true"
            >
              <path d="M10 8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 16 14v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z" />
              <path d="M10 8v5a1 1 0 0 0 1 1h5" />
              <path d="M8 4a2 2 0 0 1 2-2h6a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 22 8v6a2 2 0 0 1-2 2" />
              <path d="M16 2v5a1 1 0 0 0 1 1h5" />
            </svg>
          </button>
        </div>

        <div className="middle"></div>
        <div className="owner">
          <span className="owner-label">Account owner:</span>
          <span className="owner-name" id="owner-name">
            MATTHIEW DONOWAN
          </span>
        </div>
      </div>
    </div>
  );
}
