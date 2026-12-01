import { beforeEach, describe, expect, it, should, vi } from "vitest";

import {
  createRegisteredUser,
  validateRegistrationDraft,
} from "../../src/services/registration.service";
import { hashPassword } from "../../src/utils/password";
import { randomInt, randomUUID } from "node:crypto";
import type { PoolClient } from "pg";
import { pool } from "../../src/config/database";

vi.mock("../../src/config/database", () => ({
  pool: { connect: vi.fn() },
}));

vi.mock("../../src/utils/password", () => ({
  hashPassword: vi.fn(),
}));

vi.mock("node:crypto", () => ({
  randomInt: vi.fn(),
  randomUUID: vi.fn(),
}));

/* .......................................................... */

const validDraft = {
  personalInfo: {
    firstName: " Jan ",
    middleName: "",
    lastName: " Kowalski ",
    dateOfBirth: "1990-01-01",
    nationality: "pl",
    nationalIdType: "PESEL" as const,
    nationalIdNumber: "90010112349",
    documentType: "ID_CARD" as const,
    documentNumber: "ABC123456",
    documentIssueDate: "2020-01-01",
    documentValidUntil: "2030-01-01",
  },
  contactInfo: {
    street: " Długa ",
    buildingNumber: "10",
    apartmentNumber: "",
    postalCode: "50-001",
    city: " Wrocław ",
    country: "pl",
    email: " JAN.KOWALSKI@EXAMPLE.COM ",
    phone: "+48 501-234-567",
    termsAccepted: true,
    privacyAccepted: true,
  },
};

const verifiedPhone = "+48501234567";

const registrationRow = {
  challenge_status: "VERIFIED",
  consumed_at: new Date(),
  registration_id: "registration-123",
  verified_phone: verifiedPhone,
  form_data: validDraft,
  registration_expires_at: new Date(Date.now() + 60_000),
  completed_at: null,
};

const client = {
  query: vi.fn(),
  release: vi.fn(),
};

/* ................................................................................... */

describe("validateRegistrationDraft", () => {
  // Vaild registration data

  it("returns normalized registration data when input is valid", () => {
    const result = validateRegistrationDraft(
      structuredClone(validDraft),
      verifiedPhone,
    );

    expect(result.personalInfo).toEqual({
      firstName: "Jan",
      middleName: "",
      lastName: "Kowalski",
      dateOfBirth: "1990-01-01",
      nationality: "PL",
      nationalIdType: "PESEL",
      nationalIdNumber: "90010112349",
      documentType: "ID_CARD",
      documentNumber: "ABC123456",
      documentIssueDate: "2020-01-01",
      documentValidUntil: "2030-01-01",
    });

    expect(result.contactInfo).toEqual({
      street: "Długa",
      buildingNumber: "10",
      apartmentNumber: "",
      postalCode: "50-001",
      city: "Wrocław",
      country: "PL",
      email: "jan.kowalski@example.com",
      phone: "+48 501-234-567",
      termsAccepted: true,
      privacyAccepted: true,
      marketingConsent: false,
    });
  });

  // Invalid registration data

  it("throws an error when registration data is invalid", () => {
    expect(() => validateRegistrationDraft(null, verifiedPhone)).toThrow(
      "Invalid registration data.",
    );
  });

  // Invalid PESEL

  it("throws an error when PESEL checksum is invalid", () => {
    const draft = structuredClone(validDraft);
    draft.personalInfo.nationalIdNumber = "9010112340";

    expect(() => validateRegistrationDraft(draft, verifiedPhone)).toThrow(
      "Invalid PESEL",
    );
  });

  it("throws an error when PESEL birth date doesn not much date of birth", () => {
    const draft = structuredClone(validDraft);
    draft.personalInfo.dateOfBirth = "1991-01-01";

    expect(() =>
      validateRegistrationDraft(structuredClone(validDraft), verifiedPhone),
    ).not.toThrow();

    expect(() => validateRegistrationDraft(draft, verifiedPhone)).toThrow(
      "Invalid PESEL.",
    );
  });

  // Phone verification

  it("throws an error when phone number does not much OTP verification", () => {
    const draft = structuredClone(validDraft);
    draft.contactInfo.phone = "+48 600-000-000";

    expect(() => validateRegistrationDraft(draft, verifiedPhone)).toThrow(
      "Phone number does not match OTP verification.",
    );
  });

  // Consents

  it("throws an error when required consents are not accepted", () => {
    const draft = structuredClone(validDraft);
    draft.contactInfo.termsAccepted = false;

    expect(() => validateRegistrationDraft(draft, verifiedPhone)).toThrow(
      "Required consents must be accepted.",
    );
  });

  // Invalid email

  it("throws an error when email address is invalid", () => {
    const draft = structuredClone(validDraft);
    draft.contactInfo.email = "invalid-email";

    expect(() => validateRegistrationDraft(draft, verifiedPhone)).toThrow(
      "Invalid email address.",
    );
  });
});

describe("createRegisteredUser", async () => {
  beforeEach(() => {
    vi.clearAllMocks();
    client.query.mockReset();

    vi.mocked(pool.connect).mockImplementation(async () => {
      return client as unknown as PoolClient;
    });
    vi.mocked(hashPassword).mockResolvedValue("hashed-password");
    vi.mocked(randomInt).mockImplementation(() => 48271936);
    vi.mocked(randomUUID).mockReturnValue(
      "22222222-2222-4222-8222-222222222222",
    );
  });

  it("should create a registered user and return customer number", async () => {
    client.query
      .mockResolvedValueOnce({ rows: [] }) // BEGIN
      .mockResolvedValueOnce({ rows: [registrationRow] }) // SELECT registration
      .mockResolvedValueOnce({ rowCount: 0, rows: [] }) // check customer number
      .mockResolvedValueOnce({ rows: [{ id: "user-123" }] }) // INSERT users return id
      .mockResolvedValueOnce({ rows: [] }) // INSERT user_profiles
      .mockResolvedValueOnce({ rows: [] }) // INSERT user_personal
      .mockResolvedValueOnce({ rows: [] }) // INSERT user_contact
      .mockResolvedValueOnce({ rows: [] }) // INSERT user_addresses
      .mockResolvedValueOnce({ rows: [] }) // INSERT user_consents
      .mockResolvedValueOnce({ rows: [] }) // INSERT user_settings
      .mockResolvedValueOnce({ rowCount: 1, rows: [] }) // UPDATE regitration_request
      .mockResolvedValueOnce({ rows: [] }); // COMMIT

    const result = await createRegisteredUser(
      "challenge-123",
      "StrongPassword123!",
    );

    expect(result).toEqual({ customerNumber: "48271936" });
    expect(hashPassword).toHaveBeenCalledWith("StrongPassword123!");
    expect(client.query).toHaveBeenCalledWith(
      expect.stringMatching(/INSERT INTO user_settings\s*\(user_id\)/),
      ["user-123"],
    );
    expect(client.query).toHaveBeenCalledTimes(12);
    expect(client.release).toHaveBeenCalledTimes(1);
  });

  it("rolls back registration when creating user settings fails", async () => {
    client.query
      .mockResolvedValueOnce({ rows: [] }) // BEGIN
      .mockResolvedValueOnce({ rows: [registrationRow] })
      .mockResolvedValueOnce({ rowCount: 0, rows: [] })
      .mockResolvedValueOnce({ rows: [{ id: "user-123" }] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockRejectedValueOnce(new Error("Could not create user settings."))
      .mockResolvedValueOnce({ rows: [] }); // ROLLBACK

    await expect(
      createRegisteredUser("challenge-123", "StrongPassword123!"),
    ).rejects.toThrow("Could not create user settings.");

    expect(client.query).toHaveBeenCalledWith("ROLLBACK");
    expect(client.query).not.toHaveBeenCalledWith("COMMIT");
    expect(client.release).toHaveBeenCalledTimes(1);
  });

  it("should reject registration when OTP has not been verified", async () => {
    const pendingRegistration = {
      ...registrationRow,
      challenge_status: "PENDING",
    };

    client.query
      .mockResolvedValueOnce({ rows: [] }) // BEGIN
      .mockResolvedValueOnce({ rows: [pendingRegistration] }) // SELECT registration
      .mockResolvedValueOnce({ rows: [] }); // ROLLBACK

    const result = createRegisteredUser("challenge-123", "StrongPassword123!");

    await expect(result).rejects.toThrow(
      "Registration OTP has not been verified.",
    );

    expect(hashPassword).not.toHaveBeenCalled();
    expect(client.query).toHaveBeenCalledTimes(3);
    expect(client.release).toHaveBeenCalledTimes(1);
  });

  it("should rollback registration process when a database insert fails", async () => {
    client.query
      .mockResolvedValueOnce({ rows: [] }) // BEGIN
      .mockResolvedValueOnce({ rows: [registrationRow] }) // SELECT registration
      .mockResolvedValueOnce({ rowCount: 0, rows: [] }) // customer number check
      .mockResolvedValueOnce({ rows: [{ id: "user-123" }] }) // INSERT users
      .mockResolvedValueOnce({ rows: [] }) // INSERT user_profiles
      .mockResolvedValueOnce({ rows: [] }) // INSERT user_personal
      .mockResolvedValueOnce({ rows: [] }) // INSERT user_contact
      .mockRejectedValueOnce(new Error("Database connection failed.")) //ERROR INSERT user_addresses
      .mockResolvedValueOnce({ rows: [] }); // ROLLBACK

    const result = createRegisteredUser("challenge-123", "StrongPassword123!");

    await expect(result).rejects.toThrow();

    expect(client.query).toHaveBeenCalledTimes(9);
    expect(client.release).toHaveBeenCalledTimes(1);
  });
});
