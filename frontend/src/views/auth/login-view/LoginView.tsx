import { Link, useNavigate } from "react-router-dom";
import logo from "../../../assets/img/elorion_logo_transparent.png";
import "../auth.css";
import "../login.css";
import { InputField } from "../../../components/shared/InputField";
import { useState, type FormEvent } from "react";
import {
  validateCustomerId,
  validateLoginPassword,
} from "./validation/loginValidation";
import { OtpVerificationForm } from "../components/OtpVerificationForm";
import {
  login,
  resendLoginOtp,
  verifyLoginOtp,
} from "../../../services/authService";

type LoginErrors = {
  customerId?: string;
  password?: string;
};

type TouchedFields = {
  customerId: boolean;
  password: boolean;
};

export function LoginView() {
  const navigate = useNavigate();

  const [customerId, setCustomerId] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [otpChallengeId, setOtpChallengeId] = useState<string | null>(null);

  const [touched, setTouched] = useState<TouchedFields>({
    customerId: false,
    password: false,
  });

  function handleCustomerIdChange(value: string): void {
    setCustomerId(value);
    setLoginError("");
    if (touched.customerId) {
      setErrors((previous) => ({
        ...previous,
        customerId: validateCustomerId(value),
      }));
    }
  }

  function handlePasswordChange(value: string): void {
    setPassword(value);
    setLoginError("");
    if (touched.password) {
      setErrors((previous) => ({
        ...previous,
        password: validateLoginPassword(value),
      }));
    }
  }

  function handleCustomerIdBlur(): void {
    setTouched((previous) => ({ ...previous, customerId: true }));
    setErrors((previous) => ({
      ...previous,
      customerId: validateCustomerId(customerId),
    }));
  }

  function handlePasswordBlur(): void {
    setTouched((previous) => ({ ...previous, password: true }));
    setErrors((previous) => ({
      ...previous,
      password: validateLoginPassword(password),
    }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    if (otpChallengeId || isLoggingIn) {
      return;
    }

    const nextErrors: LoginErrors = {
      customerId: validateCustomerId(customerId),
      password: validateLoginPassword(password),
    };

    setTouched({ customerId: true, password: true });
    setErrors(nextErrors);
    setLoginError("");

    if (nextErrors.customerId || nextErrors.password) {
      return;
    }

    setIsLoggingIn(true);

    try {
      const result = await login(customerId, password);

      if (result.status === "OTP_REQUIRED") {
        setOtpChallengeId(result.challengeId);
        return;
      }

      if (result.status === "AUTHENTICATED") {
        navigate("/app/home", { replace: true });
        return;
      }

      setLoginError("Could not log in. Please check your credentials.");
    } catch {
      setLoginError("Could not log in. Please try again.");
    } finally {
      setPassword("");
      setIsLoggingIn(false);
    }
  }

  async function handleVerifyCode(code: string): Promise<void> {
    if (!otpChallengeId) {
      throw new Error("No active OTP challenge.");
    }

    await verifyLoginOtp(otpChallengeId, code);
    navigate("/app/home", { replace: true });
  }

  async function handleResendCode(): Promise<void> {
    if (!otpChallengeId) {
      throw new Error("No active OTP challenge.");
    }

    const result = await resendLoginOtp(otpChallengeId);
    setOtpChallengeId(result.challengeId);
  }

  function handleBackToLogin(): void {
    setOtpChallengeId(null);
    setPassword("");
    setLoginError("");
    setErrors({});
    setTouched({ customerId: false, password: false });
  }

  return (
    <section id="login-view" className="login-view">
      <div className="container-sm">
        <form
          className="login-form"
          id="login-form"
          noValidate
          aria-labelledby="login-heading"
          onSubmit={handleSubmit}
        >
          <header className="login-header">
            <img src={logo} alt="logo" className="logo" />
            <h1 className="login-heading" id="login-heading">
              Login to Elorion
            </h1>
          </header>

          {otpChallengeId ? (
            <OtpVerificationForm
              title="Verify your device"
              description="We sent a verification code to your phone. Enter it below to continue."
              onVerifyCode={handleVerifyCode}
              onResendCode={handleResendCode}
              onBack={handleBackToLogin}
            />
          ) : (
            <>
              <div className="login-fields">
                <InputField
                  id="login-customer-id"
                  name="customerNumber"
                  label="Customer number"
                  type="text"
                  onChange={(event) =>
                    handleCustomerIdChange(event.target.value)
                  }
                  onBlur={handleCustomerIdBlur}
                  error={errors.customerId}
                  value={customerId}
                  inputMode="numeric"
                  autoComplete="username"
                  maxLength={8}
                  required
                />

                <InputField
                  id="login-password"
                  name="password"
                  label="Password"
                  type="password"
                  onChange={(event) => handlePasswordChange(event.target.value)}
                  onBlur={handlePasswordBlur}
                  error={errors.password}
                  value={password}
                  autoComplete="current-password"
                  required
                />
              </div>

              <div className="form-actions align-right">
                <button
                  type="submit"
                  className="operation-btn operation-btn--next"
                  disabled={isLoggingIn}
                >
                  {isLoggingIn ? "Logging in..." : "Log in"}
                </button>
              </div>

              <p
                className="error-text"
                id="error-login"
                data-error="login"
                role="alert"
                aria-live="assertive"
              >
                {loginError}
              </p>

              <div className="login-actions">
                <p className="login-actions-reset">
                  <span>Forgot password?</span>
                  <button
                    className="text-button"
                    type="button"
                    id="btn-reset-pin"
                    aria-label="Reset password"
                  >
                    Reset password
                  </button>
                </p>

                <p className="login-actions-register">
                  <span>Don't have an account yet?</span>
                  <Link
                    className="text-button"
                    to="/register"
                    id="btn-signup"
                    aria-label="Sign up button"
                  >
                    Sign up
                  </Link>
                </p>
              </div>
            </>
          )}
        </form>
      </div>
    </section>
  );
}
