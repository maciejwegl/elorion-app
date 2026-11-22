import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Request, Response, NextFunction } from "express";

vi.mock("../../src/repositories/auth.repository", () => ({
  isNationalIdRegistered: vi.fn(),
}));

vi.mock("../../src/services/registration.service", () => ({
  validateRegistrationDraft: vi.fn(),
}));

vi.mock("../../src/services/otp.service", () => ({
  createOtpChallenge: vi.fn(),
}));

vi.mock("../../src/services/sms.service", () => ({
  sendOtpSms: vi.fn(),
}));

vi.mock("../../src/config/database", () => ({
  pool: {
    query: vi.fn(),
  },
}));

import { isNationalIdRegistered } from "../../src/repositories/auth.repository";
import { validateRegistrationDraft } from "../../src/services/registration.service";
import { createOtpChallenge } from "../../src/services/otp.service";
import { sendOtpSms } from "../../src/services/sms.service";
import { pool } from "../../src/config/database";
import { register } from "../../src/controllers/auth.controller";

const validDraft = {
  personalInfo: {
    firstName: "Jan",
    middleName: "",
    lastName: "Kowalski",
    dateOfBirth: "1990-01-01",
    nationality: "PL",
    nationalIdType: "PESEL" as const,
    nationalIdNumber: "90010112348",
    documentType: "ID_CARD" as const,
    documentNumber: "ABC123456",
    documentIssueDate: "2020-01-01",
    documentValidUntil: "2030-01-01",
  },
  contactInfo: {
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
  },
};

const challenge = {
  challengeId: "11111111-1111-4111-8111-111111111111",
  code: "123456",
  expiresAt: new Date(Date.now() + 5 * 60 * 1000),
};

function createResponseMock() {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
  };

  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);

  return res;
}

describe("register", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Successful registration request

  it("creates registration request and sends OTP", async () => {
    vi.mocked(validateRegistrationDraft).mockReturnValue(validDraft);
    vi.mocked(isNationalIdRegistered).mockResolvedValue(false);
    vi.mocked(pool.query).mockResolvedValue({
      rows: [{ id: "registration-123" }],
    } as never);
    vi.mocked(createOtpChallenge).mockResolvedValue(challenge);

    const req = {
      body: {
        phone: "+48 501-234-567",
        formData: structuredClone(validDraft),
      },
    } as Request;

    const res = createResponseMock();
    const next = vi.fn();

    await register(
      req as Request,
      res as unknown as Response,
      next as NextFunction,
    );

    expect(validateRegistrationDraft).toHaveBeenCalledWith(
      req.body.formData,
      req.body.phone,
    );
    expect(isNationalIdRegistered).toHaveBeenCalledWith("PESEL", "90010112348");
    expect(createOtpChallenge).toHaveBeenCalledWith(
      expect.objectContaining({
        purpose: "REGISTRATION",
        registrationId: "registration-123",
        phone: "+48 501-234-567",
      }),
    );

    expect(sendOtpSms).toHaveBeenCalledWith("+48 501-234-567", "123456");
    expect(res.json).toHaveBeenCalledWith({
      status: "OTP_REQUIRED",
      challengeId: challenge.challengeId,
    });

    expect(next).not.toHaveBeenCalled();
  });

  // Invalid registration data

  it("returns 400 when registration data is invalid", async () => {
    vi.mocked(validateRegistrationDraft).mockImplementation(() => {
      throw new Error("Invalid PESEL.");
    });

    const req = {
      body: {
        phone: "+48 501-234-567",
        formData: structuredClone(validDraft),
      },
    } as never;

    const res = createResponseMock();
    const next = vi.fn();

    await register(req, res as never, next);

    expect(res.status).toHaveBeenCalledWith(400);

    expect(res.json).toHaveBeenCalledWith({
      status: "error",
      message: "Invalid PESEL.",
    });

    expect(isNationalIdRegistered).not.toHaveBeenCalled();
    expect(pool.query).not.toHaveBeenCalled();
    expect(createOtpChallenge).not.toHaveBeenCalled();
    expect(sendOtpSms).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  // National ID already registered

  it("returns 409 when national ID is already registered", async () => {
    vi.mocked(validateRegistrationDraft).mockReturnValue(validDraft);
    vi.mocked(isNationalIdRegistered).mockResolvedValue(true);

    const req = {
      body: {
        phone: "+48 501-234-567",
        formData: structuredClone(validDraft),
      },
    } as never;

    const res = createResponseMock();
    const next = vi.fn();

    await register(req, res as never, next);

    expect(isNationalIdRegistered).toHaveBeenCalledWith("PESEL", "90010112348");

    expect(res.status).toHaveBeenCalledWith(409);

    expect(res.json).toHaveBeenCalledWith({
      status: "error",
      code: "NATIONAL_ID_ALREADY_REGISTERED",
      field: "personalInfo.nationalIdNumber",
      message: "Impossible to register with this personal data.",
    });

    expect(pool.query).not.toHaveBeenCalled();
    expect(createOtpChallenge).not.toHaveBeenCalled();
    expect(sendOtpSms).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  // SMS sending error

  it("passes SMS sending error to next middleware", async () => {
    const smsError = new Error("SMS service unavailable");

    vi.mocked(validateRegistrationDraft).mockReturnValue(validDraft);
    vi.mocked(isNationalIdRegistered).mockResolvedValue(false);
    vi.mocked(pool.query).mockResolvedValue({
      rows: [{ id: "registration-123" }],
    } as never);
    vi.mocked(createOtpChallenge).mockResolvedValue(challenge);
    vi.mocked(sendOtpSms).mockRejectedValue(smsError);

    const req = {
      body: {
        phone: "+48 501-234-567",
        formData: structuredClone(validDraft),
      },
    } as never;

    const res = createResponseMock();
    const next = vi.fn();

    await register(req, res as never, next);

    expect(pool.query).toHaveBeenCalled();
    expect(createOtpChallenge).toHaveBeenCalled();
    expect(sendOtpSms).toHaveBeenCalledWith("+48 501-234-567", "123456");
    expect(next).toHaveBeenCalledWith(smsError);
    expect(res.json).not.toHaveBeenCalled();
  });
});
