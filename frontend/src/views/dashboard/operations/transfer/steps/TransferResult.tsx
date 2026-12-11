import { Link, useLocation } from "react-router-dom";
import { FormProgress } from "../../../../../components/shared/form-progress/FormProgress";
import "./transfer-result.css";
import { useResetTransfer } from "../../../../../hooks/useTransfer";

export type TransferResultState = {
  status: "success" | "error";
  message: string;
};

function isTransferResultState(value: unknown): value is TransferResultState {
  return (
    typeof value === "object" &&
    value !== null &&
    "status" in value &&
    (value.status === "success" || value.status === "error") &&
    "message" in value &&
    typeof value.message === "string" &&
    value.message.trim().length > 0
  );
}

export function TransferResult() {
  const handleResetTransfer = useResetTransfer();
  const state: unknown = useLocation().state;
  const result = isTransferResultState(state) ? state : null;

  return (
    <div className="transfer-step transfer-result">
      <div className="card card-glass operations-result-card">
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

        <h2 className="transfer-result__title">Transfer result</h2>
        <FormProgress title="Transfer" currentStep={3} totalSteps={3} />

        <div
          className="transfer-result__content"
          role={result?.status === "error" ? "alert" : "status"}
        >
          <div
            className={`operations-result-icon${result ? ` operations-result-icon--${result.status}` : ""}`}
            aria-hidden="true"
          >
            {result?.status === "success" ? (
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m5 12 4 4L19 6" />
              </svg>
            ) : result?.status === "error" ? (
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 8v4" />
                <path d="M12 16h.01" />
              </svg>
            ) : (
              "?"
            )}
          </div>

          <div className="operations-result-header">
            <h3>
              {result?.status === "success"
                ? "Transfer completed"
                : result?.status === "error"
                  ? "Transfer failed"
                  : "Transfer status unavailable"}
            </h3>
            <p>
              {result
                ? result.message
                : "No transfer result is available. If you have submitted a transfer, check your transaction history before trying again."}
            </p>
          </div>
        </div>

        <div className="operation-btn-wrapper">
          <Link
            to="/app/transfer/form"
            className="operation-btn operation-btn--next"
            onClick={handleResetTransfer}
          >
            New transfer
          </Link>
        </div>
      </div>
    </div>
  );
}
