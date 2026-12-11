import { useDropdown } from "../useDropdown";
import { formatAccountIdentifier } from "../../../../utils/accountHelpers";
import { formatCurrency } from "../../../../utils/formatCurrency";
import type { Account } from "../../../../types/products-types";
import "./account-dropdown.css";

export type AccountDropdownProps = {
  accounts: Account[];
  selectedAccount: Account | null;
  onSelect: (accountId: string) => void;
  locale: string;
  currency: string;
  useAccountCurrency?: boolean;
  placeholder?: string;
  disabled?: boolean;
};

type AccountItemProps = {
  account: Account;
  locale: string;
  currency: string;
  withChevron?: boolean;
};

function AccountIcon({ productType }: { productType: string }) {
  switch (productType) {
    case "savings":
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M3 10h18M5 10v10m14-10v10M3 20h18M4 10l8-6 8 6" />
          <path d="M9 14v2m6-2v2" />
        </svg>
      );
    case "business-current":
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M3 21h18M4 10h16M5 10v11m14-11v11M3 10l9-7 9 7" />
          <path d="M9 14v3m6-3v3" />
        </svg>
      );
    case "credit-card-account":
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 10h18m-14 5h4" />
        </svg>
      );
    case "foreign-currency":
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M15 8.5c-.7-.7-1.6-1-2.7-1-1.4 0-2.3.7-2.3 1.8 0 2.8 5 1.1 5 4 0 1.1-1 2-2.5 2-1.1 0-2.2-.4-3-1.2M12 5.5v13" />
        </svg>
      );
    case "personal-current":
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 10h18m-14 5h5" />
        </svg>
      );
  }
}

function AccountItem({
  account,
  locale,
  currency,
  withChevron = false,
}: AccountItemProps) {
  return (
    <div className="account-item">
      <div className="account-info-left">
        <div
          className={`account-icon ${
            account.productType === "savings" ||
            account.productType === "foreign-currency"
              ? "blue"
              : "orange"
          }`}
        >
          <AccountIcon productType={account.productType} />
        </div>

        <div className="select-details">
          <span className="select-details-name">{account.name}</span>

          <span className="select-details-number">
            {formatAccountIdentifier(account)}
          </span>
        </div>
      </div>

      <div className="account-info-right">
        <div className="select-balance">
          <span className="account-balance">
            {formatCurrency(account.balance, locale, currency)}
          </span>
          <span className="balance-label">Available</span>
        </div>
        {withChevron && (
          <svg
            className="chevron"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        )}
      </div>
    </div>
  );
}

export function AccountDropdown({
  accounts,
  selectedAccount,
  onSelect,
  locale,
  currency,
  useAccountCurrency = false,
  placeholder = "Select account",
  disabled = false,
}: AccountDropdownProps) {
  const { isOpen, toggle, close, dropdownRef } = useDropdown();

  function handleSelect(accountId: string) {
    onSelect(accountId);
    close();
  }

  return (
    <div
      ref={dropdownRef}
      className={`account-dropdown${isOpen ? " is-open" : ""}`}
    >
      <button
        className="account-dropdown__trigger"
        type="button"
        aria-expanded={isOpen}
        disabled={disabled || !selectedAccount}
        onClick={toggle}
      >
        {selectedAccount ? (
          <AccountItem
            account={selectedAccount}
            locale={locale}
            currency={useAccountCurrency ? selectedAccount.currency : currency}
            withChevron
          />
        ) : (
          <span>{placeholder}</span>
        )}
      </button>

      <ul className="account-dropdown__menu">
        {accounts.map((account) => (
          <li key={account.id}>
            <button
              className="account-dropdown__option"
              type="button"
              onClick={() => handleSelect(account.id)}
            >
              <AccountItem
                account={account}
                locale={locale}
                currency={useAccountCurrency ? account.currency : currency}
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
