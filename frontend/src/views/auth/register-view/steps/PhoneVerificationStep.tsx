import { useState } from "react";
import { OtpVerificationForm } from "../../components/OtpVerificationForm";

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
  const [sendError, setSendError] = useState<string | undefined>();

  const isSending = status === "sending";

  async function handleSendCode() {
    const prevStatus = status;

    setSendError(undefined);
    setStatus("sending");

    try {
      await onSendCode();
      setStatus("sent");
    } catch {
      setSendError("Could not verify the code. Please try again.");
      setStatus(prevStatus);
    }
  }

  async function handleResendCode() {
    await onSendCode();
  }

  if (status === "sent") {
    return (
      <div className="register-step">
        <OtpVerificationForm
          title="Phone number verification"
          description={`We sent a verification code to ${maskedPhone}. Enter it below and select "Verify" to continue.`}
          onVerifyCode={onVerifyCode}
          onResendCode={handleResendCode}
          onBack={onBack}
        />
      </div>
    );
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
