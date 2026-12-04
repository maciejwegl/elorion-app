import { useState } from "react";
import { InputField } from "../../../../components/shared/InputField";
import type { PersonalInfo } from "../../../../types/register-types";
import {
  NATIONALITY_OPTIONS,
  validatePersonalInfo,
} from "../validation/personalInfoValidation";

type PersonalInfoStepProps = {
  initialValues: PersonalInfo;
  onNext: (data: PersonalInfo) => void;
  serverError?: string;
  onClearServerError: () => void;
};

type PersonalInfoTouched = Partial<Record<keyof PersonalInfo, boolean>>;
type PersonalInfoErrors = Partial<Record<keyof PersonalInfo, string>>;

export function PersonalInfoStep({
  initialValues,
  onNext,
  serverError,
  onClearServerError,
}: PersonalInfoStepProps) {
  const [values, setValues] = useState<PersonalInfo>(initialValues);
  const [errors, setErrors] = useState<PersonalInfoErrors>({});
  const [touched, setTouched] = useState<PersonalInfoTouched>({});
  const [triedToContinue, setTriedToContinue] = useState(false);

  function getVisibleError(field: keyof PersonalInfo): string | undefined {
    if (field === "nationalIdNumber" && serverError) {
      return serverError;
    }
    return touched[field] || triedToContinue ? errors[field] : undefined;
  }

  function handleChange(field: keyof PersonalInfo, value: string): void {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);

    if (field === "nationalIdNumber" || field === "nationalIdType") {
      onClearServerError();
    }

    if (touched[field] || triedToContinue) {
      setErrors(validatePersonalInfo(nextValues));
    }
  }

  function handleBlur(field: keyof PersonalInfo): void {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validatePersonalInfo(values));
  }

  function handleNext(): void {
    const nextErrors = validatePersonalInfo(values);
    setErrors(nextErrors);
    setTriedToContinue(true);

    if (Object.keys(nextErrors).some(Boolean)) {
      return;
    }

    onNext(values);
  }

  const nationalityError = getVisibleError("nationality");
  const nationalIdTypeError = getVisibleError("nationalIdType");
  const documentTypeError = getVisibleError("documentType");

  return (
    <div className="register-step" data-registration-step="1">
      <div className="row col50">
        <InputField
          id="register-first-name"
          label="First name"
          name="firstName"
          type="text"
          value={values.firstName}
          onChange={(event) => handleChange("firstName", event.target.value)}
          onBlur={() => handleBlur("firstName")}
          error={getVisibleError("firstName")}
          autoComplete="given-name"
          minLength={2}
          maxLength={50}
          required
        />

        <InputField
          id="register-middle-name"
          label="Middle name (optional)"
          name="middleName"
          type="text"
          value={values.middleName ?? ""}
          onChange={(event) => handleChange("middleName", event.target.value)}
          onBlur={() => handleBlur("middleName")}
          error={getVisibleError("middleName")}
          autoComplete="additional-name"
          maxLength={100}
        />
      </div>

      <div className="row col50">
        <InputField
          id="register-last-name"
          label="Last name"
          name="lastName"
          type="text"
          value={values.lastName}
          onChange={(event) => handleChange("lastName", event.target.value)}
          onBlur={() => handleBlur("lastName")}
          error={getVisibleError("lastName")}
          autoComplete="family-name"
          minLength={2}
          maxLength={80}
          required
        />

        <InputField
          id="register-date-of-birth"
          label="Date of birth"
          name="dateOfBirth"
          type="date"
          value={values.dateOfBirth}
          onChange={(event) => handleChange("dateOfBirth", event.target.value)}
          onBlur={() => handleBlur("dateOfBirth")}
          error={getVisibleError("dateOfBirth")}
          autoComplete="bday"
          required
        />
      </div>

      <div className="row col50">
        <div className="input-field">
          <label className="label" htmlFor="register-nationality">
            Select nationality
          </label>
          <div className="select-wrapper">
            <select
              id="register-nationality"
              name="nationality"
              className="input"
              value={values.nationality}
              onChange={(event) =>
                handleChange("nationality", event.target.value)
              }
              onBlur={() => handleBlur("nationality")}
              aria-invalid={Boolean(nationalityError)}
              aria-describedby={
                nationalityError ? "register-nationality-error" : undefined
              }
              required
            >
              <option value="" disabled>
                Select nationality
              </option>
              {NATIONALITY_OPTIONS.map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>
            <svg
              className="select-arrow"
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#607d8b"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 9l6 6l6 -6" />
            </svg>
          </div>
          {nationalityError && (
            <p
              id="register-nationality-error"
              className="error-text"
              role="alert"
            >
              {nationalityError}
            </p>
          )}
        </div>

        <div className="input-field">
          <label className="label" htmlFor="register-national-id-type">
            National identification type
          </label>
          <div className="select-wrapper">
            <select
              id="register-national-id-type"
              name="nationalIdType"
              className="input"
              value={values.nationalIdType}
              onChange={(event) =>
                handleChange("nationalIdType", event.target.value)
              }
              onBlur={() => handleBlur("nationalIdType")}
              aria-invalid={Boolean(nationalIdTypeError)}
              aria-describedby={
                nationalIdTypeError
                  ? "register-national-id-type-error"
                  : undefined
              }
              required
            >
              <option value="PESEL">PESEL</option>
              <option value="OTHER">Other</option>
            </select>
            <svg
              className="select-arrow"
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#607d8b"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 9l6 6l6 -6" />
            </svg>
          </div>
          {nationalIdTypeError && (
            <p
              id="register-national-id-type-error"
              className="error-text"
              role="alert"
            >
              {nationalIdTypeError}
            </p>
          )}
        </div>
      </div>

      <div className="row col50">
        <InputField
          id="register-national-id-number"
          label="National identification number"
          name="nationalIdNumber"
          type="text"
          value={values.nationalIdNumber}
          onChange={(event) =>
            handleChange("nationalIdNumber", event.target.value)
          }
          onBlur={() => handleBlur("nationalIdNumber")}
          error={getVisibleError("nationalIdNumber")}
          autoComplete="off"
          inputMode={values.nationalIdType === "PESEL" ? "numeric" : "text"}
          maxLength={values.nationalIdType === "PESEL" ? 11 : 30}
          required
        />

        <div className="input-field">
          <label className="label" htmlFor="register-document-type">
            Document type
          </label>
          <div className="select-wrapper">
            <select
              id="register-document-type"
              name="documentType"
              className="input"
              value={values.documentType}
              onChange={(event) =>
                handleChange("documentType", event.target.value)
              }
              onBlur={() => handleBlur("documentType")}
              aria-invalid={Boolean(documentTypeError)}
              aria-describedby={
                documentTypeError ? "register-document-type-error" : undefined
              }
              required
            >
              <option value="ID_CARD">Identity card</option>
              <option value="PASSPORT">Passport</option>
            </select>
            <svg
              className="select-arrow"
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#607d8b"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 9l6 6l6 -6" />
            </svg>
          </div>
          {documentTypeError && (
            <p
              id="register-document-type-error"
              className="error-text"
              role="alert"
            >
              {documentTypeError}
            </p>
          )}
        </div>
      </div>

      <div className="row col50">
        <InputField
          id="register-document-number"
          label="Document number"
          name="documentNumber"
          type="text"
          value={values.documentNumber}
          onChange={(event) =>
            handleChange("documentNumber", event.target.value)
          }
          onBlur={() => handleBlur("documentNumber")}
          error={getVisibleError("documentNumber")}
          autoComplete="off"
          maxLength={50}
          required
        />

        <InputField
          id="register-document-issue-date"
          label="Document issue date"
          name="documentIssueDate"
          type="date"
          value={values.documentIssueDate}
          onChange={(event) =>
            handleChange("documentIssueDate", event.target.value)
          }
          onBlur={() => handleBlur("documentIssueDate")}
          error={getVisibleError("documentIssueDate")}
          required
        />

        <InputField
          id="register-document-valid-until"
          label="Document expiry date"
          name="documentValidUntil"
          type="date"
          value={values.documentValidUntil}
          onChange={(event) =>
            handleChange("documentValidUntil", event.target.value)
          }
          onBlur={() => handleBlur("documentValidUntil")}
          error={getVisibleError("documentValidUntil")}
          required
        />
      </div>

      <div className="form-actions align-right">
        <button
          type="button"
          className="operation-btn operation-btn--next"
          onClick={handleNext}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
