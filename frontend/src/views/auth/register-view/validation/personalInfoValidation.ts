import type { PersonalInfo } from "../../../../types/register-types";

type PersonalInfoErrors = Partial<Record<keyof PersonalInfo, string>>;

export const NATIONALITY_OPTIONS = [
  ["PL", "Polish"],
  ["DE", "German"],
  ["CZ", "Czech"],
  ["SK", "Slovak"],
  ["UA", "Ukrainian"],
  ["GB", "British"],
  ["US", "American"],
  ["FR", "French"],
  ["ES", "Spanish"],
  ["IT", "Italian"],
] as const;

const NATIONALITY_CODES = new Set<string>(
  NATIONALITY_OPTIONS.map(([code]) => code),
);

const NATIONAL_ID_TYPES = ["PESEL", "OTHER"] as const;

const DOCUMENT_TYPES = ["ID_CARD", "PASSPORT"] as const;

// Date helpers

export function parseDate(value: string): Date | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return undefined;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return undefined;
  }

  return date;
}

export function getToday(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

function isAdult(birthDate: Date, today: Date): boolean {
  let age = today.getUTCFullYear() - birthDate.getUTCFullYear();

  const birthDayHasPassed =
    today.getUTCMonth() > birthDate.getUTCMonth() ||
    (today.getUTCMonth() === birthDate.getUTCMonth() &&
      today.getUTCDate() >= birthDate.getUTCDate());

  if (!birthDayHasPassed) {
    age -= 1;
  }

  return age >= 18;
}

function validateName(
  value: string,
  label: string,
  maxLength: number,
): string | undefined {
  const name = value.trim();

  if (!name) {
    return `Enter ${label.toLowerCase()}.`;
  }

  if (name.length < 2) {
    return `${label} must contain at least 2 characters.`;
  }

  if (name.length > maxLength) {
    return `${label} must not exceed ${maxLength} characters.`;
  }

  return undefined;
}

function validateMiddleName(value?: string): string | undefined {
  const middleName = value?.trim() ?? "";

  if (middleName.length > 100) {
    return "Middle name must not exceed 100 characters.";
  }

  return undefined;
}

function validateDateOfBirth(value: string): string | undefined {
  const dateOfBirth = parseDate(value);
  if (!dateOfBirth) {
    return "Enter a valid date of birth.";
  }
  const today = getToday();

  if (dateOfBirth.getTime() > today.getTime()) {
    return "Date of birth cannot be in the future.";
  }

  if (!isAdult(dateOfBirth, today)) {
    return "You must be an adult to register.";
  }

  return undefined;
}

function validateNationality(value: string): string | undefined {
  if (!NATIONALITY_CODES.has(value)) {
    return "Select nationality.";
  }

  return undefined;
}

function getPeselBirthDate(pesel: string): Date | undefined {
  if (!/^\d{11}$/.test(pesel)) {
    return undefined;
  }

  const yearPart = Number(pesel.slice(0, 2));
  const monthPart = Number(pesel.slice(2, 4));
  const day = Number(pesel.slice(4, 6));

  let year: number;
  let month: number;

  if (monthPart >= 1 && monthPart <= 12) {
    year = 1900 + yearPart;
    month = monthPart;
  } else if (monthPart >= 21 && monthPart <= 32) {
    year = 2000 + yearPart;
    month = monthPart - 20;
  } else if (monthPart >= 41 && monthPart <= 52) {
    year = 2100 + yearPart;
    month = monthPart - 40;
  } else if (monthPart >= 61 && monthPart <= 72) {
    year = 2200 + yearPart;
    month = monthPart - 60;
  } else if (monthPart >= 81 && monthPart <= 92) {
    year = 1800 + yearPart;
    month = monthPart - 80;
  } else {
    return undefined;
  }

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return undefined;
  }

  return date;
}

function hasValidPeselChecksum(pesel: string): boolean {
  if (!/^\d{11}$/.test(pesel)) {
    return false;
  }

  const weights = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3];

  const sum = weights.reduce(
    (total, weight, index) => total + Number(pesel[index]) * weight,
    0,
  );

  return (10 - (sum % 10)) % 10 === Number(pesel[10]);
}

function validateNationalIdType(value: string): string | undefined {
  if (!NATIONAL_ID_TYPES.some((type) => type === value)) {
    return "Select a valid identification type.";
  }

  return undefined;
}

function validateNationalIdNumber(values: PersonalInfo): string | undefined {
  const number = values.nationalIdNumber.trim();

  if (!number) {
    return "Enter your national identification number.";
  }

  if (values.nationalIdType === "PESEL") {
    if (!/^\d{11}$/.test(number)) {
      return "PESEL must contain exactly 11 digits.";
    }

    if (!hasValidPeselChecksum(number)) {
      return "Enter a valid PESEL number.";
    }

    const peselBirthDate = getPeselBirthDate(number);
    const formBirthDate = parseDate(values.dateOfBirth);

    if (
      !peselBirthDate ||
      !formBirthDate ||
      peselBirthDate.getTime() !== formBirthDate.getTime()
    ) {
      return "PESEL date of birth must match the date of birth above.";
    }

    return undefined;
  }

  if (number.length > 30) {
    return "Identification number must not exceed 30 characters.";
  }

  if (!/^[\p{L}\p{N} ./-]+$/u.test(number)) {
    return "Identification number contains unsupported characters.";
  }
  return undefined;
}

function validateDocumentType(value: string): string | undefined {
  if (!DOCUMENT_TYPES.some((type) => type === value)) {
    return "Select a document type.";
  }

  return undefined;
}

function validateDocumentNumber(value: string): string | undefined {
  const number = value.trim();

  if (!number) {
    return "Enter your document number.";
  }

  if (number.length > 50) {
    return "Document number must not exceed 50 characters.";
  }

  return undefined;
}

function validateDocumentIssueDate(value: string): string | undefined {
  const issueDate = parseDate(value);

  if (!issueDate) {
    return "Enter a valid document issue date.";
  }

  if (issueDate.getTime() > getToday().getTime()) {
    return "Document issue date cannot be in the future.";
  }

  return undefined;
}

function validateDocumentExpiryDate(
  issueDateValue: string,
  expiryDateValue: string,
): string | undefined {
  const expiryDate = parseDate(expiryDateValue);

  if (!expiryDate) {
    return "Enter a valid document expiry date.";
  }

  if (expiryDate.getTime() <= getToday().getTime()) {
    return "Document must not be expired.";
  }

  const issueDate = parseDate(issueDateValue);

  if (issueDate && expiryDate.getTime() <= issueDate.getTime()) {
    return "Document expiry date must be after its issue date.";
  }

  return undefined;
}

export function validatePersonalInfo(values: PersonalInfo): PersonalInfoErrors {
  const errors: PersonalInfoErrors = {};

  const firstNameError = validateName(values.firstName, "First name", 50);
  if (firstNameError) errors.firstName = firstNameError;

  const middleNameError = validateMiddleName(values.middleName);
  if (middleNameError) errors.middleName = middleNameError;

  const lastNameError = validateName(values.lastName, "Last name", 80);
  if (lastNameError) errors.lastName = lastNameError;

  const dateOfBirthError = validateDateOfBirth(values.dateOfBirth);
  if (dateOfBirthError) errors.dateOfBirth = dateOfBirthError;

  const nationalityError = validateNationality(values.nationality);
  if (nationalityError) errors.nationality = nationalityError;

  const nationalIdTypeError = validateNationalIdType(values.nationalIdType);
  if (nationalIdTypeError) {
    errors.nationalIdType = nationalIdTypeError;
  }

  const nationalIdNumberError = validateNationalIdNumber(values);
  if (nationalIdNumberError) {
    errors.nationalIdNumber = nationalIdNumberError;
  }

  const documentTypeError = validateDocumentType(values.documentType);
  if (documentTypeError) errors.documentType = documentTypeError;

  const documentNumberError = validateDocumentNumber(values.documentNumber);
  if (documentNumberError) {
    errors.documentNumber = documentNumberError;
  }

  const documentIssueDateError = validateDocumentIssueDate(
    values.documentIssueDate,
  );
  if (documentIssueDateError) {
    errors.documentIssueDate = documentIssueDateError;
  }

  const documentExpiryDateError = validateDocumentExpiryDate(
    values.documentIssueDate,
    values.documentValidUntil,
  );
  if (documentExpiryDateError) {
    errors.documentValidUntil = documentExpiryDateError;
  }

  return errors;
}
