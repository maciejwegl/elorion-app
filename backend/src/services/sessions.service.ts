import { AuthenticatedUser } from "../types/auth.types";
import {
  createSession,
  findSessionByTokenHash,
} from "../repositories/sessions.repository";
import { generateSessionToken, hashSessionToken } from "../utils/session-token";

export async function getAuthUserBySessionToken(
  sessionToken: string,
): Promise<AuthenticatedUser | null> {
  if (!sessionToken) {
    return null;
  }

  const tokenHash = hashSessionToken(sessionToken);

  const session = await findSessionByTokenHash(tokenHash);

  if (!session) {
    return null;
  }

  return {
    id: session.userId,
  };
}

export async function createUserSession(
  userId: string,
  expiresAt: Date,
): Promise<string> {
  const sessionToken = generateSessionToken();

  const tokenHash = hashSessionToken(sessionToken);

  await createSession(userId, tokenHash, expiresAt);

  return sessionToken;
}
