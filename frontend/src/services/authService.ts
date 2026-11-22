import type { RegistrationDraft } from "../types/register-types";
import { ApiError } from "./apiError";

export type LoginResult =
  | { status: "AUTHENTICATED" }
  | { status: "OTP_REQUIRED"; challengeId: string }
  | { status: "INVALID_CREDENTIALS" };

export type RegistrationResult = {
  status: "OTP_REQUIRED";
  challengeId: string;
};

export type RegistrationCompleteResult = {
  status: "REGISTERED";
  customerNumber: string;
};

export async function login(
  customerNumber: string,
  password: string,
): Promise<LoginResult> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ customerNumber, password }),
  });

  if (response.status === 401) {
    return { status: "INVALID_CREDENTIALS" };
  }

  if (!response.ok) {
    throw new Error(`Login failed (HTTP ${response.status}).`);
  }

  const data = await response.json();

  if (data.status === "AUTHENTICATED") {
    return { status: "AUTHENTICATED" };
  }

  if (
    data.status === "OTP_REQUIRED" &&
    typeof data.challengeId === "string" &&
    data.challengeId.length > 0
  ) {
    return {
      status: "OTP_REQUIRED",
      challengeId: data.challengeId,
    };
  }

  throw new Error("Unexpected login response.");
}

export async function verifyLoginOtp(
  challengeId: string,
  code: string,
): Promise<void> {
  const response = await fetch("/api/auth/login/verify-otp", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ challengeId, code }),
  });

  if (!response.ok) {
    throw new Error(`OTP verification failed (HTTP ${response.status}).`);
  }

  const data = await response.json();

  if (data.status !== "AUTHENTICATED") {
    throw new Error("OTP verification did not complete login.");
  }
}

export async function resendLoginOtp(
  challengeId: string,
): Promise<{ challengeId: string }> {
  const response = await fetch("/api/auth/login/resend-otp", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ challengeId }),
  });

  if (!response.ok) {
    throw new Error(`OTP resend failed (HTTP ${response.status}).`);
  }

  const data = await response.json();

  if (
    data.status !== "OTP_SENT" ||
    typeof data.challengeId !== "string" ||
    data.challengeId.length === 0
  ) {
    throw new Error("Unexpected OTP resend response.");
  }

  return { challengeId: data.challengeId };
}

// REGISTRATION

export async function register(
  registrationDraft: RegistrationDraft,
): Promise<RegistrationResult> {
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      phone: registrationDraft.contactInfo.phone,
      formData: registrationDraft,
    }),
  });

  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    if (data && typeof data === "object" && "code" in data) {
      const errorData = data as {
        code: string;
        message?: string;
        field?: string;
      };

      throw new ApiError(
        errorData.message ?? "Could not start registration process.",
        errorData.code,
        response.status,
        errorData.field,
      );
    }

    throw new ApiError(
      "Could not start registration process.",
      "REQUEST_FAILED",
      response.status,
    );
  }

  if (
    data &&
    typeof data === "object" &&
    "status" in data &&
    data.status === "OTP_REQUIRED" &&
    "challengeId" in data &&
    typeof data.challengeId === "string" &&
    data.challengeId.length > 0
  ) {
    return {
      status: "OTP_REQUIRED",
      challengeId: data.challengeId,
    };
  }

  throw new Error("Unexpected registration response.");
}

export async function verifyRegistrationOtp(
  challengeId: string,
  code: string,
): Promise<void> {
  const response = await fetch("/api/auth/register/verify-otp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ challengeId, code }),
  });

  if (!response.ok) {
    throw new Error(
      `Registration OTP verification failed (HTTP ${response.status}).`,
    );
  }

  const data = await response.json();

  if (data.status !== "VERIFIED") {
    throw new Error("Registration OTP verification did not complete.");
  }
}

export async function resendRegistrationOtp(
  challengeId: string,
): Promise<{ challengeId: string }> {
  const response = await fetch("/api/auth/register/resend-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ challengeId }),
  });

  if (!response.ok) {
    throw new Error(
      `Registration OTP resend failed (HTTP ${response.status}).`,
    );
  }

  const data = await response.json();

  if (
    data.status !== "OTP_SENT" ||
    typeof data.challengeId !== "string" ||
    data.challengeId.length === 0
  ) {
    throw new Error("Unexpected registration OTP resend response.");
  }

  return { challengeId: data.challengeId };
}

export async function completeRegistration(
  challengeId: string,
  password: string,
): Promise<RegistrationCompleteResult> {
  const response = await fetch("/api/auth/register/complete", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ challengeId, password }),
  });

  if (!response.ok) {
    throw new Error(
      `Registration completion failed (HTTP ${response.status}).`,
    );
  }

  const data = await response.json();

  if (
    data.status === "REGISTERED" &&
    typeof data.customerNumber === "string" &&
    data.customerNumber.length > 0
  ) {
    return {
      status: "REGISTERED",
      customerNumber: data.customerNumber,
    };
  }

  throw new Error("Unexpected registration completion response.");
}
