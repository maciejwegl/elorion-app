import type { CSSProperties } from "react";
import type { Account } from "../../../../../types/products-types";
import { formatGroupNumbers } from "../../../../../utils/accountHelpers";
import { formatCurrency } from "../../../../../utils/formatCurrency";
import { getAccountCardBackground } from "../../../../../utils/productVisuals";

const ACCOUNT_TYPE_LABELS: Record<string, string> = {
  "personal-current": "current account",
  savings: "savings account",
  "foreign-currency": "foreign currency account",
  "credit-card-account": "credit card account",
};

type AccountSlideProps = {
  account: Account;
  owner: string;
  locale: string;
  isActive: boolean;
  style?: CSSProperties;
};

export function AccountSlide({
  account,
  owner,
  locale,
  isActive,
  style,
}: AccountSlideProps) {
  const accountNumber = account.identification?.value ?? "";
  const cardBackground = getAccountCardBackground(account);
  const typeLabel = account.isPrimary
    ? "primary account"
    : (ACCOUNT_TYPE_LABELS[account.productType] ?? account.productType);

  function handleCopy() {
    navigator.clipboard.writeText(accountNumber);
  }

  return (
    <div
      className={`account-slide ${isActive ? "active" : ""}`}
      data-account-id={account.id}
      style={style}
    >
      <div className="account">
        <span className="balance-text">Balance</span>
        <span className="balance">
          {formatCurrency(account.balance, locale, account.currency)}
        </span>
      </div>

      <div className="account-details" style={{ background: cardBackground }}>
        <div className="type">
          <h3 className="account-name">{account.name}</h3>
          <span className="account-type">{typeLabel}</span>
        </div>

        <div className="number">
          <span className="account-number">
            {formatGroupNumbers(accountNumber)}
          </span>
          <button
            type="button"
            className="copy-number"
            aria-label="Copy account number"
            onClick={handleCopy}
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
              className="copy-icon"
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
          <span className="owner-name">{owner}</span>
        </div>
      </div>
    </div>
  );
}
