export class ApiError extends Error {
  public readonly code: string;
  public readonly status: number;
  public readonly field?: string;

  constructor(message: string, code: string, status: number, field?: string) {
    super(message);

    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.field = field;
  }
}
