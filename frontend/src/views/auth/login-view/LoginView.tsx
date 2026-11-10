import { Link } from "react-router-dom";
import logo from "../../../assets/img/elorion_logo_transparent.png";
import "../auth.css";
import "../login.css";
import { InputField } from "../components/InputField";
import { useState, type FormEvent } from "react";
import {
  validateCustomerId,
  validateLoginPassword,
} from "./validation/loginValidation";

type LoginErrors = {
  customerId?: string;
  password?: string;
};

type TouchedFields = {
  customerId: boolean;
  password: boolean;
};

export function LoginView() {
  const [customerId, setCustomerId] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [loginError, setLoginError] = useState("");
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

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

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

    setLoginError("Login is not available yet.");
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

          <div className="login-fields">
            <InputField
              id="login-customer-id"
              name="customerNumber"
              label="Customer number"
              type="text"
              onChange={(event) => handleCustomerIdChange(event.target.value)}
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
            <button type="submit" className="operation-btn operation-btn--next">
              Log in
            </button>
          </div>

          <p
            className="error-text"
            id="error-login"
            data-error="login"
            role="alert"
            aria-live="assertive"
          >{loginError}</p>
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
        </form>
      </div>
    </section>
  );
}
