import { useState } from "react";

type PhoneVerificationStepProps = {
  maskedPhone: string;
  onBack: () => void;
  onSendCode: () => Promise<void>;
};

export function PhoneVerificationStep({
  maskedPhone,
  onBack,
  onSendCode,
}: PhoneVerificationStepProps) {
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | undefined>();

  async function handleSendCode() {
    setSendError(undefined);
    setIsSending(true);

    try {
      await onSendCode();
    } catch {
      setSendError("Could not send the verification code. Please try again.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="register-step phone-verification">
      <h2 className="phone-verification__heading">Phone number verification</h2>

      <p className="phone-verification__description">
        We will send a 6-digit verification code to your phone number when you
        select &quot;Send code&quot;.
      </p>

      <p className="phone-verification__phone">Phone number: {maskedPhone}</p>

      {sendError && (
        <p role="alert" className="phone-verification__error">
          {sendError}
        </p>
      )}

      <div className="form-actions">
        <button
          type="button"
          className="operation-btn operation-btn--back"
          onClick={onBack}
          disabled={isSending}
        >
          Go back
        </button>

        <button
          type="button"
          className="operation-btn operation-btn--next"
          onClick={handleSendCode}
          disabled={isSending}
        >
          {isSending ? "Sending..." : "Send code"}
        </button>
      </div>
    </div>
  );
}
