import { InputField } from "../../components/InputField";
import { useState } from "react";

type VerificationStatus = "ready" | "sending" | "sent";

type PhoneVerificationStepProps = {
  maskedPhone: string;
  onBack: () => void;
  onSendCode: () => Promise<void>;
  onVerifyCode: (code: string) => Promise<void>;
};

export function PhoneVerificationStep({
  maskedPhone,
  onBack,
  onSendCode,
  onVerifyCode,
}: PhoneVerificationStepProps) {
  const [status, setStatus] = useState<VerificationStatus>("ready");
  const [verificationCode, setVerificationCode] = useState<string>("");
  const [error, setError] = useState<string | undefined>();
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  const isSending = status === "sending";

  async function handleSendCode() {
    const prevStatus = status;

    setError(undefined);
    setStatus("sending");

    try {
      await onSendCode();
      setVerificationCode("");
      setStatus("sent");
    } catch {
      setError("Could not verify the code. Please try again.");
      setStatus(prevStatus);
    }
  }

  async function handleVerifyCode() {
    if (!/^[0-9]{6}$/.test(verificationCode)) {
      setError("The verification code must contain exactly 6 digits.");
      return;
    }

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

  return (
    <div className="register-step phone-verification">
      <h2 className="phone-verification__heading">Phone number verification</h2>

      {/* View before code sending */}

      {status !== "sent" && (
        <>
          <p className="phone-verification__description">
            We will send a 6-digit verification code to your phone number when
            you select &quot;Send code&quot;.
          </p>

          <p className="phone-verification__phone">
            Phone number: {maskedPhone}
          </p>
        </>
      )}

      {/* View when code sent */}

      {status === "sent" && (
        <>
          <p className="phone-verification__description">
            We sent a verification code to {maskedPhone}. Enter it below and
            select &quot;Verify&quot; to continue.
          </p>

          <InputField
            id="verification-code"
            label="Verification code"
            name="verificationCode"
            type="text"
            value={verificationCode}
            onChange={(event) => {
              setVerificationCode(event.target.value.replace(/[^0-9]/g, ""));
              setError(undefined);
            }}
            error={error}
            aria-describedby="verification-code-hint"
            autoComplete="one-time-code"
            inputMode="numeric"
            maxLength={6}
            placeholder="000000"
            required
          />

          <p id="verification-code-hint" className="phone-verification__hint">
            The code contains 6 digits. Do not share it with anyone.
          </p>

          <button
            type="button"
            className="text-button phone-verification__resend"
            onClick={handleSendCode}
            disabled={isVerifying}
          >
            Send code again
          </button>
        </>
      )}

      <div className="form-actions">
        <button
          type="button"
          className="operation-btn operation-btn--back"
          onClick={onBack}
          disabled={isSending || isVerifying}
        >
          Go back
        </button>

        {status !== "sent" ? (
          // Before code receive
          <button
            type="button"
            className="operation-btn operation-btn--next"
            onClick={handleSendCode}
            disabled={isSending}
          >
            {isSending ? "Sending..." : "Send code"}
          </button>
        ) : (
          // After receive code
          <button
            type="button"
            className="operation-btn operation-btn--next"
            onClick={handleVerifyCode}
            disabled={isVerifying}
          >
            {isVerifying ? "Verifying" : "Verify"}
          </button>
        )}
      </div>
    </div>
  );
}
