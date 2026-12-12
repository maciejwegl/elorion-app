import "./transfer-confirmation.css";
import { FormProgress } from "../../../../../components/shared/form-progress/FormProgress";
import type { Account } from "../../../../../types/products-types";
import { useUserMe } from "../../../../../hooks/useUserMe";
import { AccountRow } from "../components/AccountRow";
import { formatCurrency } from "../../../../../utils/formatCurrency";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  transferKeys,
  useConfirmTransfer,
  useResetTransfer,
  useVerifyTransferOtp,
} from "../../../../../hooks/useTransfer";
import { isNonEmptyString, isRecord } from "../../../../../utils/helpers";
import { OtpVerificationForm } from "../../../../auth/components/OtpVerificationForm";
import type { PreparedTransfer } from "../../../../../types/transfer-types";

function formatAmountWithCurrencyCode(
  amount: string,
  locale: string,
  currency: string,
): string {
  const formattedAmount = Number(amount).toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return `${formattedAmount} ${currency}`;
}

export type TransferSummary = {
  sender: Account;
  recipient: Account;
  title: string;
  amount: string;
  date: string;
};

export function TransferConfirmation() {
  const {
    data: userMe,
    isLoading: isUserMeLoading,
    isError: isUserMeError,
  } = useUserMe();
  const routeState: unknown = useLocation().state;

  const transferId =
    isRecord(routeState) && isNonEmptyString(routeState.transferId)
      ? routeState.transferId
      : null;

  const queryClient = useQueryClient();

  const prepared = transferId
    ? queryClient.getQueryData<PreparedTransfer>(
        transferKeys.prepared(transferId),
      )
    : undefined;

  const confirmation = useConfirmTransfer();

  const verification = useVerifyTransferOtp();

  const locale = userMe?.locale ?? "pl-PL";
  const showCurrencyConversion =
    prepared?.type === "internal" &&
    prepared.conversion !== null &&
    prepared.conversion.fromCurrency !== prepared.conversion.toCurrency;

  const requiresOtp = confirmation.data?.requiresOtp === true;
  const isScheduled =
    (!requiresOtp && confirmation.data?.status === "SCHEDULED") ||
    verification.data?.status === "SCHEDULED";

  const navigate = useNavigate();

  function handleEdit(): void {
    navigate("/app/transfer/form");
  }

  function showCompletedTransfer(): void {
    navigate("/app/transfer/result", {
      state: { status: "success", message: "Your transfer was completed." },
    });
  }

  function handleConfirmTransfer(): void {
    if (!transferId) return;

    confirmation.mutate(transferId, {
      onSuccess: (response) => {
        if (!response.requiresOtp && response.status === "COMPLETED") {
          showCompletedTransfer();
        }
      },
    });

    console.log(prepared?.date);
  }

  async function handleVerifyTransferOtp(code: string): Promise<void> {
    const challengeId = confirmation.data?.challengeId;

    if (!challengeId) throw new Error("OTP challenge is missing.");

    const response = await verification.mutateAsync({ challengeId, code });

    if (response.status === "COMPLETED") {
      showCompletedTransfer();
    } else if (response.status !== "SCHEDULED") {
      throw new Error("Transfer verification did not complete.");
    }
  }

  const handleResetTransfer = useResetTransfer();

  return (
    <div className="transfer-step transfer-confirmation">
      <div className="card card-glass">
        {isUserMeLoading ? (
          <div className="confirmation-state">
            <div className="operations-spinner" />
          </div>
        ) : isUserMeError ? (
          <div className="confirmation-state" role="alert">
            Could not load user data.
          </div>
        ) : !prepared || !transferId ? (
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

              {!requiresOtp && !isScheduled && (
                <p className="header-text">
                  Please check the transfer details before confirming.
                </p>
              )}
            </header>

            {isScheduled ? (
              <p role="status">Transfer scheduled for {prepared.date}.</p>
            ) : requiresOtp ? (
              <OtpVerificationForm
                title="Verify transfer"
                description="Enter the verification code sent by SMS."
                onVerifyCode={handleVerifyTransferOtp}
              />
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
                        name={prepared.sender.name}
                        accountNumber={prepared.sender.accountNumber}
                        label=""
                        variant="from"
                      />

                      {showCurrencyConversion && prepared.conversion ? (
                        <div className="flow-amount flow-amount--fx">
                          <div className="fx-amounts">
                            <div className="fx-amount">
                              <span className="transfer-summary-label">
                                Sent
                              </span>
                              <span className="summary-value--amount fx-pill">
                                {formatAmountWithCurrencyCode(
                                  prepared.conversion.sourceAmount,
                                  locale,
                                  prepared.conversion.fromCurrency,
                                )}
                              </span>
                            </div>

                            <span className="fx-arrow" aria-hidden="true">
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
                                <path d="M5 12h14" />
                                <path d="m13 6 6 6-6 6" />
                              </svg>
                            </span>

                            <div className="fx-amount">
                              <span className="transfer-summary-label">
                                Received
                              </span>
                              <span className="summary-value--amount fx-pill fx-pill--received">
                                {formatAmountWithCurrencyCode(
                                  prepared.conversion.targetAmount,
                                  locale,
                                  prepared.conversion.toCurrency,
                                )}
                              </span>
                            </div>
                          </div>

                          <p className="fx-rate">
                            <span className="transfer-summary-label">
                              Exchange rate
                            </span>
                            <span className="fx-rate-value">
                              1 {prepared.conversion.fromCurrency} ={" "}
                              {Number(
                                prepared.conversion.exchangeRate,
                              ).toLocaleString(locale, {
                                minimumFractionDigits: 4,
                                maximumFractionDigits: 4,
                              })}{" "}
                              {prepared.conversion.toCurrency}
                            </span>
                          </p>
                        </div>
                      ) : (
                        <div className="flow-amount">
                          <span className="sr-only">Amount</span>
                          <span className="summary-value--amount">
                            {formatCurrency(
                              Number(prepared.amount),
                              locale,
                              prepared.currency,
                            )}
                          </span>
                        </div>
                      )}

                      <AccountRow
                        name={prepared.recipient.name}
                        accountNumber={prepared.recipient.accountNumber}
                        label=""
                        variant="to"
                      />
                    </div>
                  </div>

                  <div className="transfer-meta">
                    <div className="summary-row">
                      <span className="transfer-summary-label">Title</span>
                      <span className="transfer-summary-value">
                        {prepared.title}
                      </span>
                    </div>

                    <div className="summary-row">
                      <span className="transfer-summary-label">Date</span>
                      <span className="transfer-summary-value">
                        {prepared.date}
                      </span>
                    </div>
                  </div>
                </div>

                {confirmation.isError && (
                  <p className="error-text" role="alert">
                    {confirmation.error.message}
                  </p>
                )}
                {confirmation.data?.status === "PENDING" && !requiresOtp && (
                  <p className="error-text" role="alert">
                    Transfer confirmation returned an unexpected status.
                  </p>
                )}
                <div className="transfer-confirmation-actions">
                  <button
                    type="button"
                    className="operation-btn operation-btn--back"
                    onClick={handleEdit}
                    disabled={confirmation.isPending}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="operation-btn operation-btn--next"
                    onClick={handleConfirmTransfer}
                    disabled={confirmation.isPending}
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
