import { Link } from "react-router-dom";
import logo from "../../../assets/img/elorion_logo_transparent.png";
import "../auth.css";
import "./register.css";
import { FormProgress } from "../../../components/shared/form-progress/FormProgress";
import { useState } from "react";
import { PersonalInfoStep } from "./steps/PersonalInfoStep";
import { ContactInfoStep } from "./steps/ContactInfoStep";
import { PhoneVerificationStep } from "./steps/PhoneVerificationStep";
import {
  createAccount,
  sendSmsCode,
  verifySmsCode,
} from "../../../services/authorization";
import { PasswordStep } from "./steps/PasswordStep";

export type PersonalInfo = {
  firstName: string;
  middleName?: string;
  lastName: string;
  dateOfBirth: string;
  nationality: string;
  nationalIdType: "PESEL" | "OTHER";
  nationalIdNumber: string;
  documentType: "ID_CARD" | "PASSPORT";
  documentNumber: string;
  documentIssueDate: string;
  documentValidUntil: string;
};

export type ContactInfo = {
  street: string;
  buildingNumber: string;
  apartmentNumber?: string;
  postalCode: string;
  city: string;
  country: string;
  email: string;
  phone: string;
  termsAccepted: boolean;
  privacyAccepted: boolean;
  marketingConsent?: boolean;
};

export type RegistrationDraft = {
  personalInfo: PersonalInfo;
  contactInfo: ContactInfo;
};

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
    sendSmsCode();
  }

  async function handleVerifyCode(): Promise<void> {
    verifySmsCode();
    handleNextStep();
  }

  async function handleCreateAccount(): Promise<void> {
    createAccount();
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
            {step === 3 && (
              <PhoneVerificationStep
                maskedPhone=""
                onBack={handlePreviousStep}
                onSendCode={handleSendCode}
                onVerifyCode={handleVerifyCode}
              />
            )}

            {step === 4 && (
              <PasswordStep
                onBack={handlePreviousStep}
                onCreateAccount={handleCreateAccount}
              />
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
