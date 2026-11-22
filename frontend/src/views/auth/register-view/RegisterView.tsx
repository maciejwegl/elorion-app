import { Link } from "react-router-dom";
import logo from "../../../assets/img/elorion_logo_transparent.png";
import "../auth.css";
import "./register.css";
import { FormProgress } from "../../../components/shared/form-progress/FormProgress";
import { useState } from "react";
import { PersonalInfoStep } from "./steps/PersonalInfoStep";
import { ContactInfoStep } from "./steps/ContactInfoStep";
import { PhoneVerificationStep } from "./steps/PhoneVerificationStep";
import { PasswordStep } from "./steps/PasswordStep";
import { OtpVerificationForm } from "../components/OtpVerificationForm";
import {
  completeRegistration,
  register,
  resendRegistrationOtp,
  verifyRegistrationOtp,
} from "../../../services/authService";
import type { RegistrationDraft } from "../../../types/register-types";
import { ApiError } from "../../../services/apiError";

const INITIAL_REGISTRATION_DRAFT: RegistrationDraft = {
  personalInfo: {
    firstName: "",
    middleName: "",
    lastName: "",
    dateOfBirth: "",
    nationality: "",
    nationalIdType: "PESEL",
    nationalIdNumber: "",
    documentType: "ID_CARD",
    documentNumber: "",
    documentIssueDate: "",
    documentValidUntil: "",
  },

  contactInfo: {
    street: "",
    buildingNumber: "",
    apartmentNumber: "",
    postalCode: "",
    city: "",
    country: "PL",
    email: "",
    phone: "",
    termsAccepted: false,
    privacyAccepted: false,
    marketingConsent: false,
  },
};

export function RegisterView() {
  const [step, setStep] = useState<number>(1);
  const [registrationDraft, setRegistrationDraft] = useState<RegistrationDraft>(
    INITIAL_REGISTRATION_DRAFT,
  );
  const [otpChallengeId, setOtpChallengeId] = useState<string | null>(null);
  const [customerNumber, setCustomerNumber] = useState<string | null>(null);
  const [registrationError, setRegistrationError] = useState<string | null>(
    null,
  );
  const [nationalIdServerError, setNationalIdServerError] = useState<
    string | null
  >(null);

  function updateRegistrationDraft<K extends keyof RegistrationDraft>(
    step: K,
    data: Partial<RegistrationDraft[K]>,
  ) {
    setRegistrationDraft((previous) => ({
      ...previous,
      [step]: {
        ...previous[step],
        ...data,
      },
    }));
  }

  function handleNextStep(): void {
    setStep((prevStep) => prevStep + 1);
  }

  function handlePreviousStep(): void {
    setStep((prevStep) => prevStep - 1);
  }

  async function handleSendCode(): Promise<void> {
    setRegistrationError(null);
    setNationalIdServerError(null);

    try {
      const result = await register(registrationDraft);
      setOtpChallengeId(result.challengeId);
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.code === "NATIONAL_ID_ALREADY_REGISTERED"
      ) {
        setNationalIdServerError(error.message);
        setStep(1);
        return;
      }

      setRegistrationError(
        "We couldn't start your registration. Please try again.",
      );
    }
  }

  async function handleVerifyCode(code: string): Promise<void> {
    if (!otpChallengeId) {
      throw new Error("No active OTP challenge.");
    }

    await verifyRegistrationOtp(otpChallengeId, code);
    handleNextStep();
  }

  async function handleResendCode(): Promise<void> {
    if (!otpChallengeId) {
      throw new Error("No active OTP challenge.");
    }

    const result = await resendRegistrationOtp(otpChallengeId);
    setOtpChallengeId(result.challengeId);
  }

  async function handleCreateAccount(password: string): Promise<void> {
    if (!otpChallengeId) {
      setRegistrationError("No verified registration challenge found.");
      return;
    }
    setRegistrationError(null);

    try {
      const result = await completeRegistration(otpChallengeId, password);
      setCustomerNumber(result.customerNumber);
    } catch {
      setRegistrationError(
        "We couldn't complete your registration. Please try again.",
      );
    }
  }

  if (customerNumber) {
    return (
      <section id="register-view" className="login-view">
        <div className="container-lg">
          <div className="register-confirmation">
            <div className="login-form">
              <header className="login-header">
                <img src={logo} alt="Elorion" className="logo" />
                <h1 className="login-heading">Registration completed</h1>
                <p className="register-text">
                  Your Elorion account has been successfully created.
                </p>
              </header>

              <div className="register-confirmation-data">
                <div className="register-customer-number">
                  <p>Your customer number:</p>
                  <strong>{customerNumber}</strong>
                </div>
                <p>Keep this number safe. You will need it to log in.</p>
              </div>

              <div className="login-actions">
                <Link
                  to="/login"
                  className="operation-btn operation-btn--next "
                >
                  Go to login
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="register-view" className="login-view">
      <div className="container-lg">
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

          {/* Progress bar */}
          <FormProgress
            title="Registration"
            currentStep={step}
            totalSteps={4}
          />

          {/* Steps container */}
          <div className="login-fields">
            {/* Step 1 - Personal info step */}
            {step === 1 && (
              <PersonalInfoStep
                initialValues={registrationDraft.personalInfo}
                onNext={(data) => {
                  updateRegistrationDraft("personalInfo", data);
                  handleNextStep();
                }}
                serverError={nationalIdServerError ?? undefined}
                onClearServerError={() => setNationalIdServerError(null)}
              />
            )}

            {/* Step 2 - Contact info step */}
            {step === 2 && (
              <ContactInfoStep
                initialValues={registrationDraft.contactInfo}
                onNext={(data) => {
                  updateRegistrationDraft("contactInfo", data);
                  handleNextStep();
                }}
                onBack={handlePreviousStep}
              />
            )}

            {/* Step 3 - Phone verification step */}
            {step === 3 &&
              (otpChallengeId ? (
                <div className="register-step">
                  <OtpVerificationForm
                    title="Phone number verification"
                    description={`We sent a verification code to ${registrationDraft.contactInfo.phone}. Enter it below and select "Verify" to continue.`}
                    onVerifyCode={handleVerifyCode}
                    onResendCode={handleResendCode}
                    onBack={() => setOtpChallengeId(null)}
                  />
                </div>
              ) : (
                <PhoneVerificationStep
                  maskedPhone={registrationDraft.contactInfo.phone}
                  onBack={handlePreviousStep}
                  onSendCode={handleSendCode}
                />
              ))}

            {step === 4 && (
              <PasswordStep
                onBack={handlePreviousStep}
                onCreateAccount={handleCreateAccount}
              />
            )}

            {registrationError && (
              <p className="form-error" role="alert">
                {registrationError}
              </p>
            )}
          </div>

          <div className="login-actions">
            <p className="login-actions-reset">
              <span>Already have an account?</span>
              <Link to="/login" className="text-button" id="back-to-login">
                Back to login
              </Link>
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
