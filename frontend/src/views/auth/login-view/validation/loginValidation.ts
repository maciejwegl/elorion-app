export const PASSWORD_MIN_LENGTH = 15;
export const PASSWORD_MAX_LENGTH = 64;

export function validateCustomerId(value: string): string | undefined {
  if (!value) {
    return "Enter your customer number.";
  }

  if (!/^[0-9]{8}$/.test(value)) {
    return "Customer number must contain exactly 8 digits.";
  }

  return undefined;
}

export function validateLoginPassword(password: string): string | undefined {
  if (!password) {
    return "Enter your password.";
  }

  return undefined;
}

export function validatePassword(password: string): string | undefined {
  if (!password) {
    return "Enter password.";
  }

  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must contain at least ${PASSWORD_MIN_LENGTH} characters.`;
  }

  if (password.length > PASSWORD_MAX_LENGTH) {
    return `Password must not exceed ${PASSWORD_MAX_LENGTH} characters.`;
  }

  return undefined;
}

export function validateConfirmedPassword(
  password: string,
  confirmedPassword: string,
): string | undefined {
  if (!confirmedPassword) {
    return "Confirm you password.";
  }

  if (password !== confirmedPassword) {
    return "Passwords must mach.";
  }

  return undefined;
}
