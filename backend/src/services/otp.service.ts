import { randomUUID } from "node:crypto";
import {
  insertOtpChallenge,
  findOtpChallengeById,
  markExpiredOtp,
  markVerifiedOtp,
  OtpChallengeRow,
  recordFailedOtp,
} from "../repositories/otp.repository";
import { generateOtpCode, hashOtpCode, verifyOtpCode } from "../utils/otp";

type OtpChallengeContext =
  | {
      purpose: "REGISTRATION";
      registrationId: string;
    }
  | {
      purpose: "EXTERNAL_TRANSFER";
      userId: string;
      pendingOperationId?: string;
    }
  | {
      purpose: "LOAN";
      userId: string;
      pendingOperationId: string;
    }
  | {
      purpose:
        | "LOGIN_NEW_DEVICE"
        | "PASSWORD_CHANGE"
        | "SECURITY_CHANGE"
        | "PHONE_CHANGE";
      userId: string;
    };

export type VerifyOtpResult =
  | {
      status: "VERIFIED";
      pendingOperationId?: string;
    }
  | {
      status: "INVALID_CODE";
      attemptsRemaining: number;
    }
  | {
      status: "ATTEMPTS_EXCEEDED";
    }
  | {
      status: "EXPIRED";
    }
  | {
      status: "ALREADY_USED";
    }
  | {
      status: "INVALID_CHALLENGE";
    };

type CreateOtpChallengeInput = OtpChallengeContext & {
  phone: string;
  expiresAt: Date;
};

export type CreateOtpChallenge = {
  challengeId: string;
  code: string;
  expiresAt: Date;
};

function matchesOtpContext(
  challenge: OtpChallengeRow,
  context: OtpChallengeContext,
): boolean {
  if (challenge.purpose !== context.purpose) {
    return false;
  }

  if ("registrationId" in context) {
    return challenge.registrationId === context.registrationId;
  }

  if (
    "pendingOperationId" in context &&
    context.pendingOperationId !== undefined
  ) {
    return (
      challenge.userId === context.userId &&
      challenge.pendingOperationId === context.pendingOperationId
    );
  }

  return challenge.userId === context.userId;
}

// Get challenge state

function getChallengeState(
  challenge: OtpChallengeRow,
):
  | "EXPIRED"
  | "ATTEMPTS_EXCEEDED"
  | "ALREADY_USED"
  | "INVALID_CHALLENGE"
  | null {
  if (
    challenge.status === "EXPIRED" ||
    challenge.expiresAt.getTime() <= Date.now()
  ) {
    return "EXPIRED";
  }

  if (
    challenge.status === "FAILED" ||
    challenge.attempts >= challenge.maxAttempts
  ) {
    return "ATTEMPTS_EXCEEDED";
  }

  if (challenge.status === "VERIFIED" || challenge.consumedAt !== null) {
    return "ALREADY_USED";
  }

  if (challenge.status !== "PENDING") {
    return "INVALID_CHALLENGE";
  }

  return null;
}

// Create OTP challenge

export async function createOtpChallenge(
  input: CreateOtpChallengeInput,
): Promise<CreateOtpChallenge> {
  if (!input.phone.trim()) {
    throw new Error("Phone number is required");
  }

  if (
    Number.isNaN(input.expiresAt.getTime()) ||
    input.expiresAt.getTime() <= Date.now()
  ) {
    throw new Error("OTP expiration date must be in the future");
  }

  const challengeId = randomUUID();

  const code = generateOtpCode();

  const codeHash = hashOtpCode(code, challengeId);

  await insertOtpChallenge({
    id: challengeId,
    purpose: input.purpose,
    userId: "userId" in input ? input.userId : null,
    registrationId: "registrationId" in input ? input.registrationId : null,
    pendingOperationId:
      "pendingOperationId" in input ? input.pendingOperationId : null,
    phone: input.phone,
    codeHash,
    expiresAt: input.expiresAt,
  });

  return {
    challengeId,
    code,
    expiresAt: input.expiresAt,
  };
}

// Verify OTP challenge

export async function verifyOtpChallenge(
  challengeId: string,
  code: string,
  context: OtpChallengeContext,
): Promise<VerifyOtpResult> {
  const challenge = await findOtpChallengeById(challengeId);

  if (!challenge || !matchesOtpContext(challenge, context)) {
    return {
      status: "INVALID_CHALLENGE",
    };
  }

  const currentState = getChallengeState(challenge);

  if (currentState) {
    if (currentState === "EXPIRED") {
      await markExpiredOtp(challengeId);
    }

    return {
      status: currentState,
    };
  }

  const isCodeValid = verifyOtpCode(code, challenge.id, challenge.codeHash);

  if (!isCodeValid) {
    const attempt = await recordFailedOtp(challengeId);

    if (!attempt) {
      const latestChallenge = await findOtpChallengeById(challengeId);

      if (!latestChallenge) {
        return {
          status: "INVALID_CHALLENGE",
        };
      }

      const latestState = getChallengeState(latestChallenge);

      return {
        status: latestState ?? "INVALID_CHALLENGE",
      };
    }

    if (attempt.status === "FAILED") {
      return {
        status: "ATTEMPTS_EXCEEDED",
      };
    }

    return {
      status: "INVALID_CODE",
      attemptsRemaining: attempt.maxAttempts - attempt.attempts,
    };
  }

  const isChallengeVerified = await markVerifiedOtp(challengeId);
  if (!isChallengeVerified) {
    const latestChallenge = await findOtpChallengeById(challengeId);

    if (!latestChallenge) {
      return { status: "INVALID_CHALLENGE" };
    }

    const latestState = getChallengeState(latestChallenge);

    return {
      status: latestState ?? "INVALID_CHALLENGE",
    };
  }
  return {
    status: "VERIFIED",
    ...(challenge.pendingOperationId
      ? { pendingOperationId: challenge.pendingOperationId }
      : {}),
  };
}
