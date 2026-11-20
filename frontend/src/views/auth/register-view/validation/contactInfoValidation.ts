import type { ContactInfo } from "../../../../types/register-types";
import type { ContactInfoErrors } from "../steps/ContactInfoStep";

export const COUNTRY_OPTIONS = [
  ["PL", "Poland"],
  ["DE", "Germany"],
  ["CZ", "Czechia"],
  ["SK", "Slovakia"],
  ["UA", "Ukraine"],
  ["GB", "United Kingdom"],
  ["US", "United States"],
  ["FR", "France"],
  ["ES", "Spain"],
  ["IT", "Italy"],
] as const;

export const COUNTRY_CODES = new Set<string>(
  COUNTRY_OPTIONS.map(([code]) => code),
);

function validateStreet(value: string): string | undefined {
  if (!value.trim()) {
    return "Enter your street.";
  }

  if (value.length > 150) {
    return "Street must not exceed 150 characters.";
  }

  return undefined;
}

function validateBuildingNumber(value: string): string | undefined {
  if (!value.trim()) {
    return "Enter your building number.";
  }

  if (value.length > 20) {
    return "Building number must not exceed 20 characters.";
  }

  return undefined;
}

function validateApartmentNumber(value?: string): string | undefined {
  if (value && value.length > 20) {
    return "Apartment number must not exceed 20 characters.";
  }

  return undefined;
}

function validateCountry(value: string): string | undefined {
  if (!COUNTRY_CODES.has(value)) {
    return "Select a valid country.";
  }

  return undefined;
}

function validatePostalCode(
  value: string,
  country: string,
): string | undefined {
  const postalCode = value.trim().toUpperCase();

  if (!postalCode) {
    return "Enter your postal code.";
  }

  if (value.length > 20) {
    return "Postal code must not exceed 20 characters.";
  }

  switch (country) {
    case "PL":
      if (!/^\d{2}-\d{3}$/.test(postalCode)) {
        return "Enter a Polish postal code in the format 00-000.";
      }
      break;

    case "CZ":
    case "SK":
      if (!/^\d{3} ?\d{2}$/.test(postalCode)) {
        return "Enter a postal code in the format 123 45.";
      }
      break;

    case "DE":
    case "UA":
    case "FR":
    case "ES":
    case "IT":
      if (!/^\d{5}$/.test(postalCode)) {
        return "Postal code must contain 5 digits.";
      }
      break;

    case "US":
      if (!/^\d{5}(-\d{4})?$/.test(postalCode)) {
        return "Enter a ZIP code in the format 12345 or 12345-6789.";
      }
      break;

    case "GB":
      if (!/^(GIR ?0AA|[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2})$/.test(postalCode)) {
        return "Enter a UK postcode, for example SW1A 1AA.";
      }
      break;

    default:
      return undefined;
  }

  return undefined;
}

function validateCity(value: string): string | undefined {
  if (!value.trim()) {
    return "Enter your city.";
  }

  if (value.length > 100) {
    return "City must not exceed 100 characters.";
  }

  return undefined;
}

function validateEmail(value: string): string | undefined {
  const email = value.trim();

  if (!email) {
    return "Enter your email address.";
  }

  if (value.length > 255) {
    return "Email address must not exceed 255 characters.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Enter a valid email address.";
  }

  return undefined;
}

function validatePhone(value: string): string | undefined {
  const phone = value.trim();
  if (!phone) {
    return "Enter your phone number.";
  }

  if (value.length > 30) {
    return "Phone number must not exceed 30 characters.";
  }

  if (!/^\+[0-9 ()-]*[0-9][0-9 ()-]*$/.test(phone)) {
    return "Enter an international phone number starting with +.";
  }

  const digits = phone.replace(/[^0-9]/g, "");

  if (digits.startsWith("0") || digits.length < 7 || digits.length > 15) {
    return "Enter an international number with 7 to 15 digits.";
  }

  return undefined;
}

function validateTerms(accepted: boolean): string | undefined {
  if (!accepted) {
    return "Accept the terms and conditions to continue.";
  }
  return undefined;
}

function validatePrivacy(accepted: boolean): string | undefined {
  if (!accepted) {
    return "Confirm that you have read the privacy notice.";
  }
  return undefined;
}

// Final step validation

export function validateContactInfo(values: ContactInfo): ContactInfoErrors {
  const errors: ContactInfoErrors = {};

  const streetError = validateStreet(values.street);
  if (streetError) errors.street = streetError;

  const buildingNumberError = validateBuildingNumber(values.buildingNumber);
  if (buildingNumberError) errors.buildingNumber = buildingNumberError;

  const apartmentNumberError = validateApartmentNumber(values.apartmentNumber);
  if (apartmentNumberError) errors.apartmentNumber = apartmentNumberError;

  const postalCodeError = validatePostalCode(values.postalCode, values.country);
  if (postalCodeError) errors.postalCode = postalCodeError;

  const cityError = validateCity(values.city);
  if (cityError) errors.city = cityError;

  const countryError = validateCountry(values.country);
  if (countryError) errors.country = countryError;

  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;

  const phoneError = validatePhone(values.phone);
  if (phoneError) errors.phone = phoneError;

  const termsError = validateTerms(values.termsAccepted);
  if (termsError) errors.termsAccepted = termsError;

  const privacyError = validatePrivacy(values.privacyAccepted);
  if (privacyError) errors.privacyAccepted = privacyError;

  return errors;
}
