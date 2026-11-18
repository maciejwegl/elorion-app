export type LoginResult =
  | { status: "AUTHENTICATED" }
  | { status: "OTP_REQUIRED"; challengeId: string }
  | { status: "INVALID_CREDENTIALS" };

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
