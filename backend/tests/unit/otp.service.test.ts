import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../src/repositories/otp.repository", () => ({
  insertOtpChallenge: vi.fn(),
  findOtpChallengeById: vi.fn(),
  markExpiredOtp: vi.fn(),
  markVerifiedOtp: vi.fn(),
  recordFailedOtp: vi.fn(),
}));

vi.mock("../../src/utils/otp", () => ({
  generateOtpCode: vi.fn(),
  hashOtpCode: vi.fn(),
  verifyOtpCode: vi.fn(),
}));

vi.mock("node:crypto", () => ({
  randomUUID: vi.fn(),
}));

import { randomUUID } from "node:crypto";
import {
  createOtpChallenge,
  verifyOtpChallenge,
} from "../../src/services/otp.service";
import {
  findOtpChallengeById,
  insertOtpChallenge,
  markExpiredOtp,
  markVerifiedOtp,
  recordFailedOtp,
} from "../../src/repositories/otp.repository";
import type { OtpChallengeRow } from "../../src/repositories/otp.repository";
import {
  generateOtpCode,
  hashOtpCode,
  verifyOtpCode,
} from "../../src/utils/otp";

describe("createOtpChallenge", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates and saves OTP challenge", async () => {
    const challengeId = "11111111-1111-4111-8111-111111111111";
    const code = "123456";
    const codeHash = "hashed-otp-code";
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    vi.mocked(randomUUID).mockReturnValue(challengeId);
    vi.mocked(generateOtpCode).mockReturnValue(code);
    vi.mocked(hashOtpCode).mockReturnValue(codeHash);

    const input = {
      purpose: "LOGIN_NEW_DEVICE" as const,
      userId: "11111111-1111-1111-1111-111111111111",
      phone: "+48123456789",
      expiresAt,
    };

    const result = await createOtpChallenge(input);

    expect(result).toEqual({ challengeId, code, expiresAt });

    expect(hashOtpCode).toHaveBeenCalledWith(code, challengeId);

    expect(insertOtpChallenge).toHaveBeenCalledWith({
      id: challengeId,
      purpose: "LOGIN_NEW_DEVICE",
      userId: "11111111-1111-1111-1111-111111111111",
      registrationId: null,
      pendingOperationId: null,
      phone: "+48123456789",
      codeHash,
      expiresAt,
    });
  });
});

describe("verifyOtpChallenge", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns INVALID_CHALLENGE when challenge does not exist", async () => {
    const challengeId = "11111111-1111-4111-8111-111111111111";
    const code = "123456";
    const context = {
      purpose: "LOGIN_NEW_DEVICE" as const,
      userId: "22222222-2222-4222-8222-222222222222",
    };

    vi.mocked(findOtpChallengeById).mockResolvedValue(null);

    const result = await verifyOtpChallenge(challengeId, code, context);

    expect(result).toEqual({
      status: "INVALID_CHALLENGE",
    });

    expect(findOtpChallengeById).toHaveBeenCalledWith(challengeId);
    expect(verifyOtpCode).not.toHaveBeenCalled();
    expect(markVerifiedOtp).not.toHaveBeenCalled();
  });

  it("returns INVALID_CHALLENGE when context does not match", async () => {
    const challenge: OtpChallengeRow = {
      id: "11111111-1111-4111-8111-111111111111",
      purpose: "LOGIN_NEW_DEVICE",
      userId: "22222222-2222-4222-8222-222222222222",
      registrationId: null,
      pendingOperationId: null,
      phone: "+48123456789",
      codeHash: "hashed-otp-code",
      status: "PENDING",
      attempts: 0,
      maxAttempts: 5,
      resendCount: 0,
      lastSentAt: new Date(),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      consumedAt: null,
    };

    const context = {
      purpose: "LOGIN_NEW_DEVICE" as const,
      userId: "33333333-3333-4333-8333-333333333333",
    };

    vi.mocked(findOtpChallengeById).mockResolvedValue(challenge);

    const result = await verifyOtpChallenge(challenge.id, "123456", context);

    expect(result).toEqual({ status: "INVALID_CHALLENGE" });

    expect(verifyOtpCode).not.toHaveBeenCalled();
    expect(markVerifiedOtp).not.toHaveBeenCalled();
  });

  it("returns EXPIRED when challenge has expired", async () => {
    const challenge: OtpChallengeRow = {
      id: "11111111-1111-4111-8111-111111111111",
      purpose: "LOGIN_NEW_DEVICE",
      userId: "22222222-2222-4222-8222-222222222222",
      registrationId: null,
      pendingOperationId: null,
      phone: "+48123456789",
      codeHash: "hashed-otp-code",
      status: "PENDING",
      attempts: 0,
      maxAttempts: 5,
      resendCount: 0,
      lastSentAt: new Date(Date.now() - 10 * 60 * 1000),
      expiresAt: new Date(Date.now() - 5 * 60 * 1000),
      consumedAt: null,
    };

    const context = {
      purpose: "LOGIN_NEW_DEVICE" as const,
      userId: challenge.userId!,
    };

    vi.mocked(findOtpChallengeById).mockResolvedValue(challenge);
    vi.mocked(markExpiredOtp).mockResolvedValue(true);

    const result = await verifyOtpChallenge(challenge.id, "123456", context);

    expect(result).toEqual({ status: "EXPIRED" });
    expect(markExpiredOtp).toHaveBeenCalledWith(challenge.id);
    expect(verifyOtpCode).not.toHaveBeenCalled();
    expect(markVerifiedOtp).not.toHaveBeenCalled();
  });

  it("returns ALREADY_USED when challenge has already been verified", async () => {
    const challenge: OtpChallengeRow = {
      id: "11111111-1111-4111-8111-111111111111",
      purpose: "LOGIN_NEW_DEVICE",
      userId: "22222222-2222-4222-8222-222222222222",
      registrationId: null,
      pendingOperationId: null,
      phone: "+48123456789",
      codeHash: "hashed-otp-code",
      status: "VERIFIED",
      attempts: 0,
      maxAttempts: 5,
      resendCount: 0,
      lastSentAt: new Date(),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      consumedAt: new Date(),
    };

    const context = {
      purpose: "LOGIN_NEW_DEVICE" as const,
      userId: challenge.userId!,
    };

    vi.mocked(findOtpChallengeById).mockResolvedValue(challenge);

    const result = await verifyOtpChallenge(challenge.id, "123456", context);

    expect(result).toEqual({ status: "ALREADY_USED" });
    expect(verifyOtpCode).not.toHaveBeenCalled();
    expect(markVerifiedOtp).not.toHaveBeenCalled();
  });

  // When code is valid

  it("returns VERIFIED when OTP code is valid", async () => {
    const challenge: OtpChallengeRow = {
      id: "11111111-1111-4111-8111-111111111111",
      purpose: "LOGIN_NEW_DEVICE",
      userId: "22222222-2222-4222-8222-222222222222",
      registrationId: null,
      pendingOperationId: null,
      phone: "+48123456789",
      codeHash: "hashed-otp-code",
      status: "PENDING",
      attempts: 0,
      maxAttempts: 5,
      resendCount: 0,
      lastSentAt: new Date(),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      consumedAt: null,
    };

    const context = {
      purpose: "LOGIN_NEW_DEVICE" as const,
      userId: challenge.userId!,
    };

    vi.mocked(findOtpChallengeById).mockResolvedValue(challenge);
    vi.mocked(verifyOtpCode).mockReturnValue(true);
    vi.mocked(markVerifiedOtp).mockResolvedValue(true);

    const result = await verifyOtpChallenge(challenge.id, "123456", context);

    expect(result).toEqual({ status: "VERIFIED" });
    expect(verifyOtpCode).toHaveBeenCalledWith(
      "123456",
      challenge.id,
      challenge.codeHash,
    );
    expect(markVerifiedOtp).toHaveBeenCalledWith(challenge.id);
  });

  //  When code is wrong

  it("returns INVALID_CODE when OTP code is incorrect", async () => {
    const challenge: OtpChallengeRow = {
      id: "11111111-1111-4111-8111-111111111111",
      purpose: "LOGIN_NEW_DEVICE",
      userId: "22222222-2222-4222-8222-222222222222",
      registrationId: null,
      pendingOperationId: null,
      phone: "+48123456789",
      codeHash: "hashed-otp-code",
      status: "PENDING",
      attempts: 0,
      maxAttempts: 5,
      resendCount: 0,
      lastSentAt: new Date(),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      consumedAt: null,
    };

    const context = {
      purpose: "LOGIN_NEW_DEVICE" as const,
      userId: challenge.userId!,
    };

    vi.mocked(findOtpChallengeById).mockResolvedValue(challenge);
    vi.mocked(verifyOtpCode).mockReturnValue(false);
    vi.mocked(recordFailedOtp).mockResolvedValue({
      attempts: 1,
      maxAttempts: 5,
      status: "PENDING",
    });

    const result = await verifyOtpChallenge(challenge.id, "123456", context);

    expect(result).toEqual({ status: "INVALID_CODE", attemptsRemaining: 4 });
    expect(verifyOtpCode).toHaveBeenCalledWith(
      "123456",
      challenge.id,
      challenge.codeHash,
    );
    expect(recordFailedOtp).toHaveBeenCalledWith(challenge.id);
    expect(markVerifiedOtp).not.toHaveBeenCalled();
  });

  it("returns ATTEMPTS_EXCEEDED when maximum attempts are reached", async () => {
    const challenge: OtpChallengeRow = {
      id: "11111111-1111-4111-8111-111111111111",
      purpose: "LOGIN_NEW_DEVICE",
      userId: "22222222-2222-4222-8222-222222222222",
      registrationId: null,
      pendingOperationId: null,
      phone: "+48123456789",
      codeHash: "hashed-otp-code",
      status: "PENDING",
      attempts: 4,
      maxAttempts: 5,
      resendCount: 0,
      lastSentAt: new Date(),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      consumedAt: null,
    };

    const context = {
      purpose: "LOGIN_NEW_DEVICE" as const,
      userId: challenge.userId!,
    };

    vi.mocked(findOtpChallengeById).mockResolvedValue(challenge);
    vi.mocked(verifyOtpCode).mockReturnValue(false);
    vi.mocked(recordFailedOtp).mockResolvedValue({
      attempts: 5,
      maxAttempts: 5,
      status: "FAILED",
    });

    const result = await verifyOtpChallenge(challenge.id, "123456", context);

    expect(result).toEqual({ status: "ATTEMPTS_EXCEEDED" });

    expect(recordFailedOtp).toHaveBeenCalledWith(challenge.id);
    expect(markVerifiedOtp).not.toHaveBeenCalled();
  });
});
