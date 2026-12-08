import "./transfer-confirmation.css";
import { FormProgress } from "../../../../../components/shared/form-progress/FormProgress";

import "./transfer-confirmation.css";
import { useAppSelector } from "../../../../../hooks/redux";
import type { Account } from "../../../../../types/products-types";
import { useUserMe } from "../../../../../hooks/useUserMe";
import { useAccounts } from "../../../../../hooks/useAccounts";
import { AccountRow } from "../components/AccountRow";
import { formatCurrency } from "../../../../../utils/formatCurrency";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { validateTransferDraft } from "../validation/transferValidation";
import { useResetTransfer } from "../../../../../hooks/useTransfer";
import { OtpVerificationForm } from "../../../../auth/components/OtpVerificationForm";

export type TransferSummary = {
  sender: Account;
  recipient: Account;
  title: string;
  amount: string;
  date: string;
};

// type TransferConfirmationProps = {

// };

export function TransferConfirmation() {
  const [showOtp, setShowOtp] = useState(true);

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

  const draft = useAppSelector((state) => state.operations.transfer.draft);
  const isInternal = draft.type === "internal";
  const availableAccounts: Account[] = accounts ?? [];

  // Accounts
  const fromAccount = availableAccounts.find(
    (acc) => acc.id === draft.fromAccountId,
  );
  const toAccount = availableAccounts.find(
    (acc) => acc.id === draft?.toAccountId,
  );

  const locale = userMe?.locale ?? "pl-PL";
  const currency = fromAccount?.currency ?? "PLN";

  const fromName = isInternal
    ? fromAccount?.name
    : `${userMe?.firstName} ${userMe?.lastName}`;

  const fromNumber =
    fromAccount?.identification?.type === "iban"
      ? fromAccount?.identification?.value
      : undefined;

  const toName = isInternal ? toAccount?.name : draft?.recipient?.name;
  const toNumber = isInternal
    ? toAccount?.identification?.type === "iban"
      ? toAccount?.identification?.value
      : undefined
    : draft.recipient.iban;

  const isLoading = isAccountsLoading || isUserMeLoading;
  const isError = isAccountsError || isUserMeError;
  const isIncompleteData = !fromName || !fromNumber || !toName || !toNumber;

  // Re-checked on entry and again on confirm (balance, status or date may change)
  const [isRecheckFailed, setIsRecheckFailed] = useState(false);
  const hasValidationErrors =
    isRecheckFailed ||
    Object.keys(validateTransferDraft(draft, availableAccounts)).length > 0;

  const navigate = useNavigate();

  function handleEdit(): void {
    navigate("/app/transfer/form");
  }

  function confirmTransfer(): void {
    const errors = validateTransferDraft(draft, availableAccounts);

    if (Object.keys(errors).length > 0) {
      setIsRecheckFailed(true);
      return;
    }

    navigate("/app/transfer/result");
  }

  const handleResetTransfer = useResetTransfer();

  async function handleVerifyTransferOtp(): Promise<void> {
    throw new Error("Transfer OTP verification is not available yet.");
  }

  async function handleResendTransferOtp(): Promise<void> {
    throw new Error("Transfer OTP resend is not available yet.");
  }

  return (
    <div className="transfer-step transfer-confirmation">
      <div className="card card-glass">
        {isLoading ? (
          <div className="confirmation-state">
            <div className="operations-spinner" />
          </div>
        ) : isError ? (
          <div className="confirmation-state" role="alert">
            Could not load account or user data.
          </div>
        ) : isIncompleteData || hasValidationErrors ? (
          <div className="confirmation-state" role="alert">
            <p>
              Transfer details are incomplete or no longer valid. Return to the
              form.
            </p>
            <button
              type="button"
              className="operation-btn operation-btn--back"
              onClick={handleEdit}
            >
              Edit
            </button>
          </div>
        ) : (
          <div className="confirmation-content">
            <header className="view-header">
              <div className="heading-wrapper">
                <h2 className="section-heading">Confirm transfer</h2>

                <Link
                  className="btn-close"
                  to="/app/home"
                  aria-label="Close transfer view"
                  onClick={handleResetTransfer}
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

              <FormProgress title="" currentStep={2} totalSteps={3} />

              {!showOtp && (
                <p className="header-text">
                  Please check the transfer details before confirming.
                </p>
              )}
            </header>

            {showOtp ? (
              <>
                <p className="header-text otp-unavailable" role="status">
                  Transfer OTP is not available yet. No SMS has been sent.
                </p>
                <OtpVerificationForm
                  title="Verify transfer"
                  description="SMS verification will be available when transfer support is connected."
                  onVerifyCode={handleVerifyTransferOtp}
                  onResendCode={handleResendTransferOtp}
                  onBack={() => setShowOtp(false)}
                />
              </>
            ) : (
              <>
                <div className="transfer-summary">
                  <div className="transfer-flow">
                    <div className="flow-line" aria-hidden="true">
                      <span className="flow-dot flow-dot--from"></span>
                      <span className="flow-connector"></span>
                      <span className="flow-dot flow-dot--to"></span>
                    </div>

                    <div className="flow-content">
                      <AccountRow
                        name={fromName ?? ""}
                        accountNumber={fromNumber ?? ""}
                        label=""
                        variant="from"
                      />

                      <div className="flow-amount">
                        <span className="sr-only">Amount</span>
                        <span className="summary-value--amount">
                          {formatCurrency(
                            Number(draft.amount),
                            locale,
                            currency,
                          )}
                        </span>
                      </div>

                      <AccountRow
                        name={toName ?? ""}
                        accountNumber={toNumber ?? ""}
                        label=""
                        variant="to"
                      />
                    </div>
                  </div>

                  <div className="transfer-meta">
                    <div className="summary-row">
                      <span className="transfer-summary-label">Title</span>
                      <span className="transfer-summary-value">
                        {draft.title}
                      </span>
                    </div>

                    <div className="summary-row">
                      <span className="transfer-summary-label">Date</span>
                      <span className="transfer-summary-value">
                        {draft.date}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="transfer-confirmation-actions">
                  <button
                    type="button"
                    className="operation-btn operation-btn--back"
                    onClick={handleEdit}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="operation-btn operation-btn--next"
                    onClick={confirmTransfer}
                  >
                    Confirm transfer
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
