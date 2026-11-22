import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../src/repositories/auth.repository", () => ({
  findCredentialsByCustomerNumber: vi.fn(),
  recordFailedLoginAttempt: vi.fn(),
  recordSuccessfulLogin: vi.fn(),
}));

vi.mock("../../src/utils/password", () => ({
  verifyPassword: vi.fn(),
}));

vi.mock("../../src/services/trusted-devices.service", () => ({
  findTrustedDevice: vi.fn(),
}));

import {
  findCredentialsByCustomerNumber,
  recordFailedLoginAttempt,
  recordSuccessfulLogin,
} from "../../src/repositories/auth.repository";
import { verifyLoginCredentials } from "../../src/services/auth.service";
import { verifyPassword } from "../../src/utils/password";
import { findTrustedDevice } from "../../src/services/trusted-devices.service";

describe("verifyLoginCredentials", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // User doesn't exist

  it("returns INVALID_CREDENTIALS when user does not exist", async () => {
    vi.mocked(findCredentialsByCustomerNumber).mockResolvedValue(null);

    const result = await verifyLoginCredentials("48271936", "any-password");

    expect(result).toEqual({
      status: "INVALID_CREDENTIALS",
    });

    expect(findCredentialsByCustomerNumber).toHaveBeenCalledWith("48271936");
  });

  // Password incorrect

  it("returns INVALID_CREDENTIALS when password incorrect", async () => {
    vi.mocked(findCredentialsByCustomerNumber).mockResolvedValue({
      id: "11111111-1111-1111-1111-111111111111",
      passwordHash: "hashed-password",
      failedLoginAttempts: 0,
      lockedUntil: null,
    });

    vi.mocked(verifyPassword).mockResolvedValue(false);

    // ACT
    const result = await verifyLoginCredentials(
      "48271936",
      "incorrect-password",
    );

    // ASSERT
    expect(result).toEqual({
      status: "INVALID_CREDENTIALS",
    });

    expect(recordFailedLoginAttempt).toHaveBeenCalledWith(
      "11111111-1111-1111-1111-111111111111",
      5,
      15,
    );
  });

  it("returns INVALID+CREDENTIALS when account is locked", async () => {
    vi.mocked(findCredentialsByCustomerNumber).mockResolvedValue({
      id: "11111111-1111-1111-1111-111111111111",
      passwordHash: "hashed-password",
      failedLoginAttempts: 5,
      lockedUntil: new Date(Date.now() + 10 * 60 * 1000),
    });

    const result = await verifyLoginCredentials("48271936", "any-password");

    expect(result).toEqual({
      status: "INVALID_CREDENTIALS",
    });

    expect(verifyPassword).not.toHaveBeenCalled();
    expect(recordFailedLoginAttempt).not.toHaveBeenCalled();
  });

  // Correct password untrusted device

  it("returns OTP_REQUIRED when password correct but device is not trusted", async () => {
    vi.mocked(findCredentialsByCustomerNumber).mockResolvedValue({
      id: "11111111-1111-1111-1111-111111111111",
      passwordHash: "hashed-password",
      failedLoginAttempts: 0,
      lockedUntil: null,
    });

    vi.mocked(verifyPassword).mockResolvedValue(true);
    vi.mocked(findTrustedDevice).mockResolvedValue(null);

    const result = await verifyLoginCredentials("48271936", "any-password");

    expect(result).toEqual({
      status: "OTP_REQUIRED",
      userId: "11111111-1111-1111-1111-111111111111",
    });

    expect(findTrustedDevice).toHaveBeenCalledWith(
      "11111111-1111-1111-1111-111111111111",
      undefined,
    );

    expect(recordSuccessfulLogin).not.toHaveBeenCalled();
  });

  it("returns TRUSTED_DEVICE on correct password and define device as trusted", async () => {
    vi.mocked(findCredentialsByCustomerNumber).mockResolvedValue({
      id: "11111111-1111-1111-1111-111111111111",
      passwordHash: "hashed-password",
      failedLoginAttempts: 0,
      lockedUntil: null,
    });

    vi.mocked(verifyPassword).mockResolvedValue(true);
    vi.mocked(findTrustedDevice).mockResolvedValue({
      id: "trusted-device-123",
    });

    const result = await verifyLoginCredentials(
      "48271936",
      "correct-password",
      "device-token-123",
    );

    expect(result).toEqual({
      status: "TRUSTED_DEVICE",
      userId: "11111111-1111-1111-1111-111111111111",
      deviceId: "trusted-device-123",
    });

    expect(findTrustedDevice).toHaveBeenCalledWith(
      "11111111-1111-1111-1111-111111111111",
      "device-token-123",
    );

    expect(recordSuccessfulLogin).toHaveBeenCalledWith(
      "11111111-1111-1111-1111-111111111111",
    );
    expect(recordFailedLoginAttempt).not.toHaveBeenCalled();
  });
});
