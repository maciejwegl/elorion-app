import "dotenv/config";

const SENDLY_API_URL = "https://api.sendly.link/api/sms";

type SendSmsInput = {
  to: string;
  body: string;
};

export async function sendSms(input: SendSmsInput): Promise<string> {
  const apiToken = process.env.SENDLY_API_TOKEN;

  if (!apiToken) {
    throw new Error("SENDLY_API_TOKEN is not configured.");
  }

  const response = await fetch(SENDLY_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      to: input.to,
      body: input.body,
    }),
    signal: AbortSignal.timeout(10_000),
  });

  const data: unknown = await response.json();

  if (!response.ok) {
    throw new Error(`SENDLY request failed (HTTP ${response.status}).`);
  }

  if (
    typeof data !== "object" ||
    data === null ||
    !("message_id" in data) ||
    typeof data.message_id !== "string"
  ) {
    throw new Error("Unexpected SENDLY API response.");
  }

  return data.message_id;
}

export async function sendOtpSms(phone: string, code: string): Promise<string> {
  const normalizedPhone = phone.replace(/[\s()+-]/g, "");

  if (!/^\d{9,11}$/.test(normalizedPhone)) {
    throw new Error("Invalid recipient phone number.");
  }

  if (!/^\d{6}$/.test(code)) {
    throw new Error("Invalid OTP code.");
  }

  const message = `Elorion: kod autoryzacji ${code}. Nie udostępniaj go nikomu.`;

  return sendSms({ to: normalizedPhone, body: message });
}
