import type { ReactNode } from "react";
import { useDropdown } from "../useDropdown";

type DropdownOption<Value extends string> = {
  value: Value;
  label: string;
  icon?: ReactNode;
};

type SimpleDropdownProps<Value extends string> = {
  options: DropdownOption<Value>[];
  onSelect: (value: Value) => void;
  trigger: ReactNode | ((isOpen: boolean) => ReactNode);
  className?: string;
  triggerClassName?: string;
  ariaLabel?: string;
};

export function SimpleDropdown<Value extends string>({
  options,
  onSelect,
  trigger,
  className = "",
  triggerClassName = "",
  ariaLabel,
}: SimpleDropdownProps<Value>) {
  const { isOpen, toggle, close, dropdownRef } = useDropdown();

  function handleSelect(value: Value) {
    onSelect(value);
    close();
  }

  return (
    <div
      ref={dropdownRef}
      className={`dropdown ${className} ${isOpen ? "is-open" : ""}`}
      data-dropdown-type="menu"
    >
      <button
        className={`dropdown-trigger ${triggerClassName}`}
        type="button"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        onClick={toggle}
      >
        {typeof trigger === "function" ? trigger(isOpen) : trigger}
      </button>

      <ul className="dropdown-menu">
        {options.map((option) => (
          <li key={option.value}>
            <button
              className="dropdown-option"
              type="button"
              data-value="settings"
              onClick={() => handleSelect(option.value)}
            >
              {option.label}
              {option.icon}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
