import { Link } from "react-router-dom";
import logo from "../../assets/img/elorion_logo_transparent.png";
import "./login.css";

export function RegisterView() {
  return (
    <section id="register-view" className="login-view">
      <div className="container-md">
        <form
          className="login-form"
          id="register-form"
          noValidate
          aria-labelledby="register-heading"
        >
          <header className="login-header">
            <img src={logo} alt="logo" className="logo" />
            <h1 className="login-heading" id="register-heading">
              Welcome to Elorion
            </h1>
            <p className="register-text">Create new account</p>
          </header>

          <div className="login-fields">
            <div className="register-step" data-registration-step="1">
              <p
                className="error-text"
                data-step-error="1"
                role="alert"
                aria-live="assertive"
              ></p>
              <div className="row col50">
                <div className="input-field">
                  <label className="label" htmlFor="register-first-name">
                    First name
                  </label>
                  <input
                    type="text"
                    id="register-first-name"
                    name="firstname"
                    className="input"
                    required
                  />
                </div>

                <div className="input-field">
                  <label className="label" htmlFor="register-last-name">
                    Last name
                  </label>
                  <input
                    type="text"
                    id="register-last-name"
                    name="lastname"
                    className="input"
                    required
                  />
                </div>
              </div>

              <div className="row col50">
                <div className="input-field">
                  <label className="label" htmlFor="register-date-of-birth">
                    Date of birth
                  </label>
                  <input
                    type="date"
                    id="register-date-of-birth"
                    name="dateOfBirth"
                    className="input"
                    required
                  />
                </div>

                <div className="input-field">
                  <label className="label" htmlFor="register-nationality">
                    Nationality
                  </label>
                  <div className="select-wrapper">
                    <select
                      id="register-nationality"
                      name="nationality"
                      className="input"
                      required
                    >
                      <option value="" disabled>
                        Select nationality
                      </option>
                      <option value="PL">Polish</option>
                      <option value="DE">German</option>
                      <option value="CZ">Czech</option>
                      <option value="SK">Slovak</option>
                      <option value="UA">Ukrainian</option>
                      <option value="GB">British</option>
                      <option value="US">American</option>
                      <option value="FR">French</option>
                      <option value="ES">Spanish</option>
                      <option value="IT">Italian</option>
                    </select>
                    <svg
                      className="select-arrow"
                      xmlns="http://www.w3.org/2000/svg"
                      strokeWidth="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#607d8b"
                      stroke-width="1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M6 9l6 6l6 -6" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="form-actions align-right">
                <button
                  type="button"
                  className="login-btn square-btn btn-next-step"
                  id="btn-register-continue"
                >
                  Continue
                </button>
              </div>
            </div>

            <div className="register-step hidden" data-registration-step="2">
              <p
                className="error-text"
                data-step-error="2"
                role="alert"
                aria-live="assertive"
              ></p>
              <div className="row">
                <div className="input-field">
                  <label className="label" htmlFor="register-username">
                    Username
                  </label>
                  <input
                    type="text"
                    id="register-username"
                    name="username"
                    className="input"
                    required
                  />
                </div>

                <div className="input-field">
                  <label className="label" htmlFor="register-email">
                    {" "}
                    Email{" "}
                  </label>
                  <input
                    type="email"
                    id="register-email"
                    name="email"
                    className="input"
                    required
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="login-btn square-btn btn-step-back"
                >
                  Go back
                </button>

                <button
                  type="button"
                  className="login-btn square-btn btn-next-step"
                >
                  Continue
                </button>
              </div>
            </div>

            <div className="register-step hidden" data-registration-step="3">
              <p
                className="error-text"
                data-step-error="3"
                role="alert"
                aria-live="assertive"
              ></p>
              <div className="input-field">
                <label className="label" htmlFor="register-pin">
                  Create 4-digit PIN
                </label>
                <input
                  type="password"
                  id="register-pin"
                  name="pin"
                  className="input"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  minLength={4}
                  maxLength={4}
                  required
                />
              </div>

              <div className="input-field">
                <label className="label" htmlFor="register-pin-confirm">
                  Confirm PIN
                </label>
                <input
                  type="password"
                  id="register-pin-confirm"
                  name="confirmPin"
                  className="input"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  minLength={4}
                  maxLength={4}
                  required
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="login-btn square-btn btn-step-back"
                >
                  Go back
                </button>

                <button
                  type="submit"
                  className="login-btn square-btn btn-next-step"
                  id="btn-register"
                >
                  Create account
                </button>
              </div>
            </div>
          </div>

          <div className="login-actions">
            <p className="login-actions-reset">
              <span>Already have an account?</span>
              <Link to="/login" className="text-button" id="back-to-login">
                Back to login
              </Link>
            </p>
          </div>

          <p
            className="error-text"
            data-error="register"
            role="alert"
            aria-live="assertive"
          ></p>
        </form>
      </div>
    </section>
  );
}
