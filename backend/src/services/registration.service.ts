import type { PoolClient } from "pg";
import { getToday, isAdult, isValidDate } from "../utils/dateUtils";
import { randomInt, randomUUID } from "node:crypto";

import { pool } from "../config/database";
import { hashPassword } from "../utils/password";

type PersonalInfo = {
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

type ContactInfo = {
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

type RegistrationDraft = {
  personalInfo: PersonalInfo;
  contactInfo: ContactInfo;
};

type RegistrationCompleteRow = {
  challenge_status: string;
  consumed_at: Date | null;
  registration_id: string;
  verified_phone: string;
  form_data: unknown;
  registration_expires_at: Date;
  completed_at: Date | null;
};

const CONSENT_VERSIONS = {
  TERMS: "1.0",
  PRIVACY: "1.0",
  MARKETING: "1.0",
} as const;

export const REGISTRATION_PASSWORD_MIN_LENGTH = 15;
export const REGISTRATION_PASSWORD_MAX_LENGTH = 64;

const NATIONALITY_CODES = new Set([
  "PL",
  "DE",
  "CZ",
  "SK",
  "UA",
  "GB",
  "US",
  "FR",
  "ES",
  "IT",
]);

const COUNTRY_CODES = new Set([
  "PL",
  "DE",
  "CZ",
  "SK",
  "UA",
  "GB",
  "US",
  "FR",
  "ES",
  "IT",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isNonEmptyString(value: unknown): value is string {
  return isString(value) && value.trim().length > 0;
}

// PESEL validation

function getPeselBirthDate(pesel: string): string | null {
  if (!/^\d{11}$/.test(pesel)) {
    return null;
  }

  const yearPart = Number(pesel.slice(0, 2));
  const monthPart = Number(pesel.slice(2, 4));
  const dayPart = Number(pesel.slice(4, 6));

  let year = 0;
  let month = 0;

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
    return null;
  }

  const birthDate = [
    year.toString().padStart(4, "0"),
    month.toString().padStart(2, "0"),
    dayPart.toString().padStart(2, "0"),
  ].join("-");

  return isValidDate(birthDate) ? birthDate : null;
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
  const checksum = (10 - (sum % 10)) % 10;

  return checksum === Number(pesel[10]);
}

function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

function isValidPostalCode(postalCode: string, country: string): boolean {
  const value = postalCode.trim().toUpperCase();

  switch (country) {
    case "PL":
      return /^\d{2}-\d{3}$/.test(value);

    case "CZ":
    case "SK":
      return /^\d{3} ?\d{2}$/.test(value);

    case "DE":
    case "UA":
    case "FR":
    case "ES":
    case "IT":
      return /^\d{5}$/.test(value);

    case "US":
      return /^\d{5}(-\d{4})?$/.test(value);

    case "GB":
      return /^(GIR ?0AA|[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2})$/.test(value);

    default:
      return false;
  }
}

export function validateRegistrationDraft(
  input: unknown,
  verifiedPhone: string,
): RegistrationDraft {
  if (!isRecord(input)) {
    throw new Error("Invalid registration data.");
  }

  const { personalInfo, contactInfo } = input;

  if (!isRecord(personalInfo) || !isRecord(contactInfo)) {
    throw new Error("Invalid registration data.");
  }

  // Personal information

  const {
    firstName,
    middleName,
    lastName,
    dateOfBirth,
    nationality,
    nationalIdType,
    nationalIdNumber,
    documentType,
    documentNumber,
    documentIssueDate,
    documentValidUntil,
  } = personalInfo;

  //   First name
  if (
    !isNonEmptyString(firstName) ||
    firstName.trim().length < 2 ||
    firstName.trim().length > 50
  ) {
    throw new Error("Invalid first name.");
  }

  //   Middle name

  if (
    middleName !== undefined &&
    (!isString(middleName) || middleName?.trim().length > 100)
  ) {
    throw new Error("Invalid middle name.");
  }

  //   Last name

  if (
    !isNonEmptyString(lastName) ||
    lastName.trim().length < 2 ||
    lastName.trim().length > 80
  ) {
    throw new Error("Invalid last name.");
  }

  //   Nationality

  if (
    !isString(nationality) ||
    !NATIONALITY_CODES.has(nationality.toUpperCase())
  ) {
    throw new Error("Invalid nationality.");
  }

  if (nationalIdType !== "PESEL" && nationalIdType !== "OTHER") {
    throw new Error("Invalid national ID type.");
  }

  if (!isNonEmptyString(nationalIdNumber)) {
    throw new Error("Invalid national ID number.");
  }

  const normalizedNationalId = nationalIdNumber.trim();

  // PESEL birth date vs document date of birth
  if (nationalIdType === "PESEL") {
    const peselBirthDate = getPeselBirthDate(normalizedNationalId);

    if (
      !peselBirthDate ||
      !hasValidPeselChecksum(normalizedNationalId) ||
      peselBirthDate !== dateOfBirth
    ) {
      throw new Error("Invalid PESEL.");
    }
  } else if (
    normalizedNationalId.length > 30 ||
    !/^[\p{L}\p{N} ./-]+$/u.test(normalizedNationalId)
  ) {
    throw new Error("Invalid national ID number.");
  }

  // Document type

  if (documentType !== "ID_CARD" && documentType !== "PASSPORT") {
    throw new Error("Invalid document type.");
  }

  // Document number

  if (!isNonEmptyString(documentNumber) || documentNumber.trim().length > 50) {
    throw new Error("Invalid document number.");
  }

  // Date of birth

  if (
    !isString(dateOfBirth) ||
    !isValidDate(dateOfBirth) ||
    !isAdult(dateOfBirth)
  ) {
    throw new Error("Invalid date of birth.");
  }

  // Document issue date
  if (
    !isString(documentIssueDate) ||
    !isValidDate(documentIssueDate) ||
    documentIssueDate > getToday()
  ) {
    throw new Error("Invalid document issue date.");
  }

  //   Document valid until
  if (
    !isString(documentValidUntil) ||
    !isValidDate(documentValidUntil) ||
    documentValidUntil <= getToday() ||
    documentValidUntil <= documentIssueDate
  ) {
    throw new Error("Invalid document expiration date.");
  }

  // Contact information

  const {
    street,
    buildingNumber,
    apartmentNumber,
    postalCode,
    city,
    country,
    email,
    phone,
    termsAccepted,
    privacyAccepted,
    marketingConsent,
  } = contactInfo;

  // Street

  if (!isNonEmptyString(street) || street.trim().length > 150) {
    throw new Error("Invalid street.");
  }

  // Building number

  if (!isNonEmptyString(buildingNumber) || buildingNumber.trim().length > 20) {
    throw new Error("Invalid building number.");
  }

  // Apartment number

  if (
    apartmentNumber !== undefined &&
    (!isString(apartmentNumber) || apartmentNumber.trim().length > 20)
  ) {
    throw new Error("Invalid apartment number.");
  }

  // City

  if (!isNonEmptyString(city) || city.trim().length > 100) {
    throw new Error("Invalid city.");
  }

  // Country code

  if (!isString(country) || !COUNTRY_CODES.has(country.toUpperCase())) {
    throw new Error("Invalid country.");
  }

  // Postal code

  if (
    !isNonEmptyString(postalCode) ||
    postalCode.length > 20 ||
    !isValidPostalCode(postalCode, country.toUpperCase())
  ) {
    throw new Error("Invalid postal code.");
  }

  // Email

  if (
    !isNonEmptyString(email) ||
    email.trim().length > 255 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    throw new Error("Invalid email address.");
  }

  // Phone number

  if (
    !isNonEmptyString(phone) ||
    phone.length > 30 ||
    !/^\+[0-9 ()-]*[0-9][0-9 ()-]*$/.test(phone)
  ) {
    throw new Error("Invalid phone number.");
  }

  const phoneDigits = normalizePhone(phone);
  const verifiedPhoneDigits = normalizePhone(verifiedPhone);

  if (
    phoneDigits.length < 7 ||
    phoneDigits.length > 15 ||
    phoneDigits.startsWith("0") ||
    phoneDigits !== verifiedPhoneDigits
  ) {
    throw new Error("Phone number does not match OTP verification.");
  }

  // Consents

  if (termsAccepted !== true || privacyAccepted !== true) {
    throw new Error("Required consents must be accepted.");
  }

  if (marketingConsent !== undefined && typeof marketingConsent !== "boolean") {
    throw new Error("Invalid marketing consent.");
  }

  // Return normalized registration data

  return {
    personalInfo: {
      firstName: firstName.trim(),
      middleName: middleName?.trim() ?? "",
      lastName: lastName.trim(),
      dateOfBirth,
      nationality: nationality.toUpperCase(),
      nationalIdType,
      nationalIdNumber: normalizedNationalId,
      documentType,
      documentNumber: documentNumber.trim(),
      documentIssueDate,
      documentValidUntil,
    },
    contactInfo: {
      street: street.trim(),
      buildingNumber: buildingNumber.trim(),
      apartmentNumber: apartmentNumber?.trim() ?? "",
      postalCode: postalCode.trim().toUpperCase(),
      city: city.trim(),
      country: country.toUpperCase(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      termsAccepted,
      privacyAccepted,
      marketingConsent: marketingConsent ?? false,
    },
  };
}

async function generateCustomerNumber(client: PoolClient): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt++) {
    const customerNumber = String(randomInt(10_000_000, 100_000_000));

    const result = await client.query(
      `
      SELECT 1
      FROM users
      WHERE customer_number = $1
      `,
      [customerNumber],
    );

    if (result.rowCount === 0) {
      return customerNumber;
    }
  }
  throw new Error("Could not generate a unique customer number.");
}

export async function createRegisteredUser(
  challengeId: string,
  password: string,
): Promise<{ customerNumber: string }> {
  if (
    typeof password !== "string" ||
    password.length < REGISTRATION_PASSWORD_MIN_LENGTH ||
    password.length > REGISTRATION_PASSWORD_MAX_LENGTH
  ) {
    throw new Error(
      `Password must contain between ${REGISTRATION_PASSWORD_MIN_LENGTH} and ${REGISTRATION_PASSWORD_MAX_LENGTH} characters.`,
    );
  }

  const client = await pool.connect();

  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const result = await client.query<RegistrationCompleteRow>(
      `
            SELECT
                oc.status AS challenge_status,
                oc.consumed_at,
                oc.registration_id,
                oc.phone AS verified_phone,
                rr.form_data,
                rr.expires_at AS registration_expires_at,
                rr.completed_at
            FROM otp_challenges AS oc
            JOIN registration_requests AS rr
            ON rr.id = oc.registration_id
            WHERE oc.id = $1
            AND oc.purpose = 'REGISTRATION'
            FOR UPDATE OF oc, rr
            `,
      [challengeId],
    );

    const registration = result.rows[0];

    if (!registration) {
      throw new Error("Registration challenge not found.");
    }

    if (
      registration.challenge_status !== "VERIFIED" ||
      !registration.consumed_at
    ) {
      throw new Error("Registration OTP has not been verified.");
    }

    if (registration.registration_expires_at <= new Date()) {
      throw new Error("Registration request has expired.");
    }
    if (registration.completed_at !== null) {
      throw new Error("Registration has already been completed.");
    }

    const draft = validateRegistrationDraft(
      registration.form_data,
      registration.verified_phone,
    );

    const passwordHash = await hashPassword(password);

    const customerNumber = await generateCustomerNumber(client);

    const customerId = randomUUID();

    const userResult = await client.query<{ id: string }>(
      `
        INSERT INTO users (
                customer_number,
                password_hash
        )
        VALUES ($1, $2)
        RETURNING id
        `,
      [customerNumber, passwordHash],
    );

    const userId = userResult.rows[0]?.id;

    if (!userId) {
      throw new Error("Could not create user.");
    }

    await client.query(
      `
            INSERT INTO user_profiles (
                user_id,
                customer_id
            )
            VALUES ($1, $2)
            `,
      [userId, customerId],
    );

    await client.query(
      `
            INSERT INTO user_personal (
                user_id,
                first_name,
                middle_name,
                last_name,
                date_of_birth,
                nationality,
                national_id_type,
                national_id_number,
                document_type,
                document_number,
                document_issue_date,
                document_valid_until
            )
            VALUES (
                $1, $2, $3, $4, $5, $6,
                $7, $8, $9, $10, $11, $12
                )
            `,
      [
        userId,
        draft.personalInfo.firstName,
        draft.personalInfo.middleName || null,
        draft.personalInfo.lastName,
        draft.personalInfo.dateOfBirth,
        draft.personalInfo.nationality,
        draft.personalInfo.nationalIdType,
        draft.personalInfo.nationalIdNumber,
        draft.personalInfo.documentType,
        draft.personalInfo.documentNumber,
        draft.personalInfo.documentIssueDate,
        draft.personalInfo.documentValidUntil,
      ],
    );

    await client.query(
      `
            INSERT INTO user_contact (
                user_id,
                email,
                phone,
                phone_verified_at
            )
            VALUES ($1, $2, $3, now())
            `,
      [userId, draft.contactInfo.email, draft.contactInfo.phone],
    );

    await client.query(
      `
            INSERT INTO user_addresses (
                user_id,
                street,
                building_number,
                apartment_number,
                postal_code,
                city,
                country
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            `,
      [
        userId,
        draft.contactInfo.street,
        draft.contactInfo.buildingNumber,
        draft.contactInfo.apartmentNumber || null,
        draft.contactInfo.postalCode,
        draft.contactInfo.city,
        draft.contactInfo.country,
      ],
    );

    await client.query(
      `
            INSERT INTO user_consents (
                user_id,
                consent_type,
                accepted,
                version
            )
            VALUES
                ($1, 'TERMS', TRUE, $2),
                ($1, 'PRIVACY', TRUE, $3),
                ($1, 'MARKETING', $4, $5)
            
            `,
      [
        userId,
        CONSENT_VERSIONS.TERMS,
        CONSENT_VERSIONS.PRIVACY,
        draft.contactInfo.marketingConsent,
        CONSENT_VERSIONS.MARKETING,
      ],
    );

    await client.query(
      `
            INSERT INTO user_settings (user_id)
            VALUES ($1)
            `,
      [userId],
    );

    const updateResult = await client.query(
      `
            UPDATE registration_requests
            SET completed_at = NOW()
            WHERE id = $1
              AND completed_at IS NULL
            `,
      [registration.registration_id],
    );

    if (updateResult.rowCount !== 1) {
      throw new Error("Could not complete registration request.");
    }

    await client.query("COMMIT");
    transactionStarted = false;

    return { customerNumber };
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch {}
    }
    throw error;
  } finally {
    client.release();
  }
}
