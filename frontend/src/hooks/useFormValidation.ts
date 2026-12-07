import { useState } from "react";

export type FormErrors<T> = Partial<Record<keyof T, string>>;

type FormValidator<T> = (values: T) => FormErrors<T>;

type FormTouched<T> = Partial<Record<keyof T, boolean>>;

type UseFormValidationOptions<T> = {
  values: T;
  validate: FormValidator<T>;
};

export function useFormValidation<T extends object>({
  values,
  validate,
}: UseFormValidationOptions<T>) {
  const [errors, setErrors] = useState<FormErrors<T>>({});
  const [touched, setTouched] = useState<FormTouched<T>>({});
  const [triedToContinue, setTriedToContinue] = useState(false);

  function handleChange(field: keyof T, nextValues: T): void {
    if (touched[field] || triedToContinue) {
      setErrors(validate(nextValues));
    }
  }

  function handleBlur(field: keyof T): void {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validate(values));
  }

  function getVisibleError(field: keyof T): string | undefined {
    return touched[field] || triedToContinue ? errors[field] : undefined;
  }

  function validateForm(nextValues: T = values): boolean {
    const nextErrors = validate(nextValues);
    setErrors(nextErrors);
    setTriedToContinue(true);

    return Object.keys(nextErrors).length === 0;
  }

  function resetValidation(): void {
    setErrors({});
    setTouched({});
    setTriedToContinue(false);
  }

  return {
    errors,
    touched,
    triedToContinue,
    handleChange,
    handleBlur,
    getVisibleError,
    validateForm,
    resetValidation,
  };
}
