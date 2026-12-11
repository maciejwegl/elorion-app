import { useState } from "react";
import { InputField } from "../../../../components/shared/InputField";
import type { ContactInfo } from "../../../../types/register-types";
import {
  COUNTRY_OPTIONS,
  validateContactInfo,
} from "../validation/contactInfoValidation";

type ContactInfoStepProps = {
  initialValues: ContactInfo;
  onNext: (data: ContactInfo) => void;
  onBack: () => void;
};

type ContactInfoTouched = Partial<Record<keyof ContactInfo, boolean>>;
export type ContactInfoErrors = Partial<Record<keyof ContactInfo, string>>;

export function ContactInfoStep({
  initialValues,
  onNext,
  onBack,
}: ContactInfoStepProps) {
  const [values, setValues] = useState<ContactInfo>(initialValues);
  const [errors, setErrors] = useState<ContactInfoErrors>({});
  const [touched, setTouched] = useState<ContactInfoTouched>({});
  const [triedToContinue, setTriedToContinue] = useState(false);

  function getVisibleError(field: keyof ContactInfo): string | undefined {
    return touched[field] || triedToContinue ? errors[field] : undefined;
  }

  function handleChange(
    field: keyof ContactInfo,
    value: string | boolean,
  ): void {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);

    if (
      touched[field] ||
      triedToContinue ||
      (field === "country" && touched.postalCode)
    ) {
      setErrors(validateContactInfo(nextValues));
    }
  }

  function handleBlur(field: keyof ContactInfo): void {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validateContactInfo(values));
  }

  function handleNext(): void {
    const nextErrors = validateContactInfo(values);
    setErrors(nextErrors);
    setTriedToContinue(true);

    if (Object.keys(nextErrors).some(Boolean)) {
      return;
    }

    onNext(values);
  }

  const countryError = getVisibleError("country");
  const termsError = getVisibleError("termsAccepted");
  const privacyError = getVisibleError("privacyAccepted");

  return (
    <div className="register-step">
      <div className="row col50">
        <InputField
          id="register-street"
          label="Street"
          name="street"
          type="text"
          value={values.street}
          onChange={(event) => handleChange("street", event.target.value)}
          onBlur={() => handleBlur("street")}
          error={getVisibleError("street")}
          autoComplete="address-line1"
          maxLength={150}
          required
        />

        <InputField
          id="register-building-number"
          label="Building number"
          name="buildingNumber"
          type="text"
          value={values.buildingNumber}
          onChange={(event) =>
            handleChange("buildingNumber", event.target.value)
          }
          onBlur={() => handleBlur("buildingNumber")}
          error={getVisibleError("buildingNumber")}
          autoComplete="address-line2"
          maxLength={20}
          required
        />
      </div>

      <div className="row col50">
        <InputField
          id="register-apartment-number"
          label="Apartment number (optional)"
          name="apartmentNumber"
          type="text"
          value={values.apartmentNumber ?? ""}
          onChange={(event) =>
            handleChange("apartmentNumber", event.target.value)
          }
          onBlur={() => handleBlur("apartmentNumber")}
          error={getVisibleError("apartmentNumber")}
          maxLength={20}
        />

        <InputField
          id="register-postal-code"
          label="Postal code"
          name="postalCode"
          type="text"
          value={values.postalCode}
          onChange={(event) => handleChange("postalCode", event.target.value)}
          onBlur={() => handleBlur("postalCode")}
          error={getVisibleError("postalCode")}
          autoComplete="postal-code"
          maxLength={20}
          required
        />
      </div>

      <div className="row col50">
        <InputField
          id="register-city"
          label="City"
          name="city"
          type="text"
          value={values.city}
          onChange={(event) => handleChange("city", event.target.value)}
          onBlur={() => handleBlur("city")}
          error={getVisibleError("city")}
          autoComplete="address-level2"
          maxLength={100}
          required
        />

        <div className="input-field">
          <label className="label" htmlFor="register-country">
            Country
          </label>
          <div className="select-wrapper">
            <select
              id="register-country"
              name="country"
              className="input"
              value={values.country}
              onChange={(event) => handleChange("country", event.target.value)}
              onBlur={() => handleBlur("country")}
              autoComplete="country"
              aria-invalid={countryError ? true : undefined}
              aria-describedby={
                countryError ? "register-country-error" : undefined
              }
              required
            >
              <option value="" disabled>
                Select country
              </option>
              {COUNTRY_OPTIONS.map(([code, label]) => (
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
          {countryError && (
            <p id="register-country-error" className="error-text" role="alert">
              {countryError}
            </p>
          )}
        </div>
      </div>

      <div className="row col50">
        <InputField
          id="register-email"
          label="Email"
          name="email"
          type="email"
          value={values.email}
          onChange={(event) => handleChange("email", event.target.value)}
          onBlur={() => handleBlur("email")}
          error={getVisibleError("email")}
          autoComplete="email"
          maxLength={255}
          required
        />

        <InputField
          id="register-phone"
          label="Phone number"
          name="phone"
          type="tel"
          value={values.phone}
          onChange={(event) => handleChange("phone", event.target.value)}
          onBlur={() => handleBlur("phone")}
          error={getVisibleError("phone")}
          autoComplete="tel"
          maxLength={30}
          required
        />
      </div>

      <fieldset className="register-consents">
        <legend>Consents</legend>
        <label className="register-consents__item">
          <input
            type="checkbox"
            name="termsAccepted"
            checked={values.termsAccepted}
            onChange={(event) =>
              handleChange("termsAccepted", event.target.checked)
            }
            onBlur={() => handleBlur("termsAccepted")}
            aria-invalid={termsError ? true : undefined}
            aria-describedby={termsError ? "register-terms-error" : undefined}
            required
          />
          <span>I accept the terms and conditions.</span>
        </label>
        {termsError && (
          <p id="register-terms-error" className="error-text" role="alert">
            {termsError}
          </p>
        )}

        <label className="register-consents__item">
          <input
            type="checkbox"
            name="privacyAccepted"
            checked={values.privacyAccepted}
            onChange={(event) =>
              handleChange("privacyAccepted", event.target.checked)
            }
            onBlur={() => handleBlur("privacyAccepted")}
            aria-invalid={privacyError ? true : undefined}
            aria-describedby={
              privacyError ? "register-privacy-error" : undefined
            }
            required
          />
          <span>I acknowledge the privacy notice.</span>
        </label>
        {privacyError && (
          <p id="register-privacy-error" className="error-text" role="alert">
            {privacyError}
          </p>
        )}

        <label className="register-consents__item">
          <input
            type="checkbox"
            name="marketingConsent"
            checked={values.marketingConsent ?? false}
            onChange={(event) =>
              handleChange("marketingConsent", event.target.checked)
            }
          />
          <span>I agree to receive marketing communications (optional).</span>
        </label>
      </fieldset>

      <div className="form-actions">
        <button
          type="button"
          className="operation-btn operation-btn--back"
          onClick={onBack}
        >
          Go back
        </button>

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
