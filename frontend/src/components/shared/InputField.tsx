import type { ComponentPropsWithoutRef } from "react";

type InputFieldProps = ComponentPropsWithoutRef<"input"> & {
  id: string;
  label: string;
  type: React.HTMLInputTypeAttribute;
  error?: string;
};

export function InputField({
  id,
  label,
  type,
  error,
  className,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  ...inputProps
}: InputFieldProps) {
  const errorId = `${id}-error`;
  const describedByIds = [describedBy, error ? errorId : undefined]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="input-field">
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <input
        {...inputProps}
        id={id}
        type={type}
        className={className ? `input ${className}` : "input"}
        aria-invalid={error ? true : ariaInvalid}
        aria-describedby={describedByIds || undefined}
      />

      {error && (
        <p id={errorId} className="error-text">
          {error}
        </p>
      )}
    </div>
  );
}
