import { Link } from "react-router-dom";
import logo from "../../assets/img/elorion_logo_transparent.png";
import "./login.css";

export function LoginView() {
  return (
    <section id="login-view" className="login-view">
      <div className="container-sm">
        <form
          className="login-form"
          id="login-form"
          noValidate
          aria-labelledby="login-heading"
        >
          <header className="login-header">
            <img src={logo} alt="logo" className="logo" />
            <h1 className="login-heading" id="login-heading">
              Login to Elorion
            </h1>
          </header>

          <div className="login-fields">
            <div className="input-field">
              <label className="label" htmlFor="username">
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                className="input"
                required
              />
            </div>

            <div className="input-field">
              <label className="label" htmlFor="pin">
                PIN
              </label>
              <input
                type="password"
                id="pin"
                name="pin"
                className="input"
                inputMode="numeric"
                maxLength={4}
                pattern="[0-9]{4}"
                required
              />
            </div>
          </div>

          <div className="form-actions align-right">
            <button type="submit" className="login-btn square-btn">
              Log in
            </button>
          </div>

          <p
            className="error-text"
            id="error-login"
            data-error="login"
            role="alert"
            aria-live="assertive"
          ></p>
          <div className="login-actions">
            <p className="login-actions-reset">
              <span>Forgot PIN?</span>
              <button
                className="text-button"
                type="button"
                id="btn-reset-pin"
                aria-label="Reset PIN"
              >
                Reset current PIN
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
