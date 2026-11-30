import type { UserMe } from "../types/user-types";
import { apiRequest } from "./apiRequest";

export async function fetchUserMe(): Promise<UserMe> {
  return apiRequest<UserMe>("/api/users/me");
}
