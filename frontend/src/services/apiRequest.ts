import { ApiError } from "./apiError";

type ApiRequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

export async function apiRequest<T>(
  url: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, {
    ...options,
    credentials: options.credentials ?? "include",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  let data: unknown = null;

  const contentType = response.headers.get("Content-Type");

  if (contentType?.includes("application/json")) {
    data = await response.json();
  }

  if (!response.ok) {
    const errorData =
      data && typeof data === "object"
        ? (data as { message?: string; code?: string; field?: string })
        : {};

    throw new ApiError(
      errorData.message ?? `Request failed (HTTP ${response.status}).`,
      errorData.code ?? "REQUEST_FAILED",
      response.status,
      errorData.field,
    );
  }

  return data as T;
}
