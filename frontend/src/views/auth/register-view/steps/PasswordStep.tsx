import { useState } from "react";
import { InputField } from "../../../../components/shared/InputField";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  validateConfirmedPassword,
  validatePassword,
} from "../../login-view/validation/loginValidation";

type PasswordErrors = {
  password?: string;
  confirmedPassword?: string;
};

type TouchedFields = {
  password: boolean;
  confirmedPassword: boolean;
};

type PasswordStepProps = {
  onBack: () => void;
  onCreateAccount: (password: string) => Promise<void>;
};

export function PasswordStep({ onBack, onCreateAccount }: PasswordStepProps) {
  const [password, setPassword] = useState("");
  const [confirmedPassword, setConfirmedPassword] = useState("");
  const [errors, setErrors] = useState<PasswordErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touched, setTouched] = useState<TouchedFields>({
    password: false,
    confirmedPassword: false,
  });

  function handlePasswordChange(value: string): void {
    setPassword(value);

    if (touched.password) {
      setErrors((prev) => ({
        ...prev,
        password: validatePassword(value),
      }));
    }

    if (touched.confirmedPassword) {
      setErrors((prev) => ({
        ...prev,
        confirmedPassword: validateConfirmedPassword(value, confirmedPassword),
      }));
    }
  }

  function handleConfirmedPasswordChange(value: string): void {
    setConfirmedPassword(value);

    if (touched.confirmedPassword) {
      setErrors((prev) => ({
        ...prev,
        confirmedPassword: validateConfirmedPassword(password, value),
      }));
    }
  }

  function handlePasswordBlur(): void {
    setTouched((prev) => ({ ...prev, password: true }));
    setErrors((prev) => ({ ...prev, password: validatePassword(password) }));
  }

  function handleConfirmedPasswordBlur(): void {
    setTouched((prev) => ({ ...prev, confirmedPassword: true }));
    setErrors((prev) => ({
      ...prev,
      confirmedPassword: validateConfirmedPassword(password, confirmedPassword),
    }));
  }

  async function handleCreateAccount(): Promise<void> {
    if (isSubmitting) return;

    const nextErrors: PasswordErrors = {
      password: validatePassword(password),
      confirmedPassword: validateConfirmedPassword(password, confirmedPassword),
    };

    setTouched({
      password: true,
      confirmedPassword: true,
    });

    setErrors(nextErrors);

    if (nextErrors.password || nextErrors.confirmedPassword) {
      return;
    }

    setIsSubmitting(true);

    try {
      await onCreateAccount(password);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="register-step">
      <InputField
        id="new-password"
        name="password"
        label="Create password"
        type="password"
        onChange={(event) => handlePasswordChange(event.target.value)}
        onBlur={handlePasswordBlur}
        error={errors.password}
        value={password}
        autoComplete="new-password"
        minLength={PASSWORD_MIN_LENGTH}
        maxLength={PASSWORD_MAX_LENGTH}
        required
      />

      <InputField
        id="confirm-password"
        name="confirmedPassword"
        label="Confirm password"
        type="password"
        value={confirmedPassword}
        onChange={(event) => handleConfirmedPasswordChange(event.target.value)}
        onBlur={handleConfirmedPasswordBlur}
        error={errors.confirmedPassword}
        maxLength={PASSWORD_MAX_LENGTH}
        autoComplete="new-password"
        required
      />

      <div className="form-actions">
        <button
          type="button"
          className="operation-btn operation-btn--back"
          onClick={onBack}
          disabled={isSubmitting}
        >
          Go back
        </button>

        <button
          type="button"
          className="operation-btn operation-btn--next"
          onClick={handleCreateAccount}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </div>
    </div>
  );
}
