import { useState } from "react";
import { InputField } from "../../../components/shared/InputField";
import "./otp-verification.css";

export type OtpVerificationFormProps = {
  title: string;
  description: string;
  onVerifyCode: (code: string) => Promise<void>;
  onResendCode?: () => Promise<void>;
  onBack?: () => void;
};

export function OtpVerificationForm({
  title,
  description,
  onVerifyCode,
  onResendCode,
  onBack,
}: OtpVerificationFormProps) {
  const [verificationCode, setVerificationCode] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const isBusy = isVerifying || isResending;

  function validateCode() {
    if (!/^[0-9]{6}$/.test(verificationCode)) {
      setError("The verification code must contain exactly 6 digits.");
      return false;
    }

    return true;
  }

  async function handleVerifyCode() {
    if (!validateCode()) return;

    setError(undefined);
    setIsVerifying(true);

    try {
      await onVerifyCode(verificationCode);
    } catch {
      setError("Could not verify the code. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  }

  async function handleResendCode() {
    if (!onResendCode || isBusy) return;

    setError(undefined);
    setIsResending(true);

    try {
      await onResendCode();
      setVerificationCode("");
    } catch {
      setError("Could not send a new verification code. Please try again.");
    } finally {
      setIsResending(false);
    }
  }

  return (
    <div className="otp-verification">
      <h2 className="otp-verification__heading">{title}</h2>

      <p className="otp-verification__description">{description}</p>

      <InputField
        id="otp-verification-code"
        label="Verification code"
        name="verificationCode"
        type="text"
        value={verificationCode}
        onChange={(event) => {
          setVerificationCode(
            event.target.value.replace(/[^0-9]/g, "").slice(0, 6),
          );
          setError(undefined);
        }}
        onBlur={() => {
          validateCode();
        }}
        error={error}
        aria-describedby="otp-verification-hint"
        autoComplete="one-time-code"
        inputMode="numeric"
        maxLength={6}
        placeholder="000000"
        required
      />

      <p id="otp-verification-hint" className="otp-verification__hint">
        The code contains 6 digits. Do not share it with anyone.
      </p>

      {onResendCode && (
        <button
          type="button"
          className="text-button otp-verification__resend"
          onClick={handleResendCode}
          disabled={isBusy}
        >
          Resend code
        </button>
      )}

      <div className="form-actions">
        {onBack && (
          <button
            type="button"
            className="operation-btn operation-btn--back"
            onClick={onBack}
            disabled={isBusy}
          >
            Go back
          </button>
        )}

        <button
          type="button"
          className="operation-btn operation-btn--next"
          onClick={handleVerifyCode}
          disabled={isBusy}
        >
          {isVerifying ? "Verifying..." : "Verify"}
        </button>
      </div>
    </div>
  );
}
