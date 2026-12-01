import { HttpError } from "../middleware/error.middleware";
import { getUserMe } from "../repositories/user.repository";
import { UserMe } from "../types/user.types";

export async function getUserMeService(userId: string): Promise<UserMe> {
  const user = await getUserMe(userId);

  if (!user) {
    throw new HttpError(404, "User data not found.");
  }
  return user;
}
