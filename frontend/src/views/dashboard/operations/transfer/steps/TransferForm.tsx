import { useState } from "react";
import { SegmentedControls } from "../../../../../components/shared/segmented-controls/SegmentedControls";
import type {
  SegmentedControlOption,
  TransferType,
} from "../../../../../components/shared/segmented-controls/SegmentedControls";
import "./transfer-form.css";
import { AccountDropdown } from "../../../../../components/shared/dropdown/account-dropdown/AccountDropdown";
import { useAccounts } from "../../../../../hooks/useAccounts";
import { useUserMe } from "../../../../../hooks/useUserMe";

const transferTypeOptions: SegmentedControlOption<TransferType>[] = [
  {
    value: "internal",
    content: (
      <>
        <span className="icon-wrapper">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#000000"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 7l-18 0" />
            <path d="M18 10l3 -3l-3 -3" />
            <path d="M6 20l-3 -3l3 -3" />
            <path d="M3 17l18 0" />
          </svg>
        </span>
        <div className="button-content">
          <span className="button-title">Domestic transfer</span>
          <span className="button-description">Instant | no fee</span>
        </div>
      </>
    ),
  },
  {
    value: "external",
    content: (
      <>
        <span className="icon-wrapper">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#000000"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 21l18 0" />
            <path d="M3 10l18 0" />
            <path d="M5 6l7 -3l7 3" />
            <path d="M4 10l0 11" />
            <path d="M20 10l0 11" />
            <path d="M8 14l0 3" />
            <path d="M12 14l0 3" />
            <path d="M16 14l0 3" />
          </svg>
        </span>
        <div className="button-content">
          <span className="button-title">External transfer</span>
          <span className="button-description">To another bank account</span>
        </div>
      </>
    ),
  },
];

export function TransferForm() {
  const [transferType, setTransferType] = useState<TransferType>("internal");
  const [accountFromId, setAccountFromId] = useState<string | null>(null);
  const [accountToId, setAccountToId] = useState<string | null>(null);

  const {
    data: accounts,
    isLoading: isAccountsLoading,
    isError: isAccountsError,
  } = useAccounts();

  const {
    data: userMe,
    isLoading: isUserMeLoading,
    isError: isUserMeError,
  } = useUserMe();

  const availableAccounts = accounts ?? [];
  const locale = userMe?.locale ?? "pl-PL";
  const currency = userMe?.currency ?? "PLN";

  if (accounts?.length && accountFromId === null) {
    const primary =
      accounts.find((account) => account.isPrimary) ?? accounts[0];

    if (primary) {
      const otherAccount = accounts.find(
        (account) => account.id !== primary.id,
      );

      setAccountFromId(primary.id);
      setAccountToId(otherAccount?.id ?? null);
    }
  }

  const accountFrom =
    availableAccounts.find((account) => account.id === accountFromId) ?? null;
  const accountTo =
    availableAccounts.find((account) => account.id === accountToId) ?? null;

  const accountsForFrom = availableAccounts.filter(
    (account) => account.id !== accountFromId,
  );
  const accountsForTo = availableAccounts.filter(
    (account) => account.id !== accountToId,
  );

  function selectAccountFrom(selectedAccountId: string) {
    if (selectedAccountId === accountToId) {
      setAccountToId(accountFromId);
    }

    setAccountFromId(selectedAccountId);
  }

  function selectAccountTo(selectedAccountId: string) {
    if (selectedAccountId === accountFromId) {
      setAccountFromId(accountToId);
    }

    setAccountToId(selectedAccountId);
  }

  function handleSubmitTransfer() {
    console.log("Submit transfer");
  }

  function handleReplaceAccounts() {
    setAccountFromId(accountToId);
    setAccountToId(accountFromId);
  }

  const isLoading = isAccountsLoading || isUserMeLoading;

  return (
    <div className="transfer card card-glass">
      <header className="view-header">
        <div className="heading-wrapper">
          <h2 className="section-heading">Send money</h2>

          <button
            className="btn-close"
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
          Choose where the money goes and how much to send.
        </p>
      </header>

      <SegmentedControls
        ariaLabel="Transfer type"
        value={transferType}
        options={transferTypeOptions}
        onChange={setTransferType}
      />

      {isLoading && <div className="operations-spinner"></div>}

      {isAccountsError && <div>Could not load accounts.</div>}

      {isUserMeError && <div role="alert">Could not load user data.</div>}

      <form className="operation-form" action="">
        <div className="form-group">
          <div className="input-field">
            <span className="label">From account</span>
            <AccountDropdown
              accounts={accountsForFrom}
              selectedAccount={accountFrom}
              onSelect={selectAccountFrom}
              locale={locale}
              currency={currency}
            />

            <span className="error-msg"></span>
          </div>

          <div className="direction">
            <button
              className="btn-swap"
              type="button"
              onClick={handleReplaceAccounts}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#000000"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M17 3l0 18" />
                <path d="M10 18l-3 3l-3 -3" />
                <path d="M7 21l0 -18" />
                <path d="M20 6l-3 -3l-3 3" />
              </svg>
            </button>
          </div>

          <div className="transfer-recipient">
            <div
              className={`transfer-recipient-option${
                transferType === "internal" ? "" : " hidden"
              }`}
            >
              <div className="input-field">
                <span className="label"> To account </span>
                <AccountDropdown
                  accounts={accountsForTo}
                  selectedAccount={accountTo}
                  onSelect={selectAccountTo}
                  locale={locale}
                  currency={currency}
                />
                <span className="error-msg"></span>
              </div>
            </div>
            <div
              className={`transfer-recipient-option${
                transferType === "external" ? "" : " hidden"
              }`}
            >
              <div className="input-field">
                <label className="label" htmlFor="external-recipient-name">
                  Recipient name
                </label>

                <div className="input-wrapper">
                  <input
                    className="input"
                    id="external-recipient-name"
                    type="text"
                    name="recipient-name"
                    autoComplete="name"
                  />

                  <button
                    type="button"
                    className="btn-search-recipient"
                    title="Search saved recipients"
                    aria-label="Search saved recipients"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                      <circle cx="19" cy="11" r="2.5" />
                      <path d="m21 13 1.5 1.5" />
                    </svg>
                  </button>
                </div>

                <span className="error-msg"></span>
              </div>

              <div className="input-field">
                <label className="label" htmlFor="iban">
                  Account number (IBAN)
                </label>

                <input
                  className="input"
                  id="iban"
                  type="text"
                  name="iban"
                  autoComplete="off"
                  placeholder="PL00 0000 0000 0000 0000 0000"
                />

                <span className="error-msg"></span>
              </div>
            </div>
          </div>
        </div>

        <div className="form-group">
          <div className="input-field">
            <label className="label" htmlFor="transfer-title">
              Title
            </label>

            <input
              className="input"
              id="transfer-title"
              type="text"
              name="transfer-title"
            />
            <span className="error-msg" role="alert"></span>
          </div>
        </div>

        <div className="form-group">
          <div className="input-field">
            <label className="label" htmlFor="transfer-amount">
              Amount
            </label>

            <div className="amount-card-box">
              <div className="amount-input-container">
                <input
                  id="transfer-amount"
                  type="text"
                  className="amount-input-centered"
                  placeholder="0,00 PLN"
                  autoComplete="off"
                  name="transfer-amount"
                />
              </div>

              <div className="adds-wrapper">
                <div className="quick-amounts-inside">
                  <button type="button" className="btn-quick-amount">
                    100 PLN
                  </button>
                  <button type="button" className="btn-quick-amount">
                    200 PLN
                  </button>
                  <button type="button" className="btn-quick-amount">
                    500 PLN
                  </button>
                </div>

                <div className="available-funds-inside">
                  Available funds:
                  <strong>12 480,55 PLN</strong>
                </div>
              </div>
            </div>
            <span className="error-msg" role="alert"></span>
          </div>
        </div>

        <div className="form-group">
          <div className="input-field">
            <label className="label" htmlFor="transfer-date">
              Transfer date
            </label>

            <input
              id="transfer-date"
              type="date"
              name="transfer-date"
              className="input"
              required
            />
            <span className="error-msg" role="alert"></span>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="operation-btn operation-btn--next"
            onClick={handleSubmitTransfer}
          >
            <span>Submit</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#000000"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10 14l11 -11" />
              <path d="M21 3l-6.5 18a.55 .55 0 0 1 -1 0l-3.5 -7l-7 -3.5a.55 .55 0 0 1 0 -1l18 -6.5" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
