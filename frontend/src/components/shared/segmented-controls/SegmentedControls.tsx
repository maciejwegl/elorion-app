import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import "./segmented-controls.css";

export type TransactionType = "all" | "incomes" | "expenses";
export type DateRange = "14 days" | "30 days" | "all";
export type InterestRateType = "fixed" | "variable";
export type TransferType = "internal" | "external";

// Jedna opcja: wartość (zapamiętywana w stanie) i zawartość (to, co widać na przycisku)
export type SegmentedControlOption<OptionValue extends string> = {
  value: OptionValue;
  content: ReactNode;
};

type SegmentedControlsProps<OptionValue extends string> = {
  value: OptionValue; // aktualnie wybrana opcja
  options: SegmentedControlOption<OptionValue>[]; // lista wszystkich opcji
  onChange: (value: OptionValue) => void; // wywoływane po kliknięciu opcji
  ariaLabel: string; // opis kontrolki dla czytników ekranu
  className?: string; // opcjonalna dodatkowa klasa CSS
};

export function SegmentedControls<OptionValue extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  className = "",
}: SegmentedControlsProps<OptionValue>) {
  // Referencje do elementów DOM, których wymiary trzeba zmierzyć
  const controlRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  // Ustawia kolorowe tło (wskaźnik) pod aktywnym przyciskiem
  function updateIndicator() {
    const control = controlRef.current;
    const indicator = indicatorRef.current;
    const activeButton = control?.querySelector<HTMLButtonElement>(
      ".segmented-control__button.is-active",
    );

    if (!control || !indicator || !activeButton) return;

    // Gdy kontrolka jest ukryta, jej wymiary wynoszą 0, więc nie ma czego mierzyć
    if (activeButton.offsetWidth === 0) return;

    indicator.style.width = `${activeButton.offsetWidth}px`;
    indicator.style.transform = `translateX(${activeButton.offsetLeft}px)`;
  }

  // Po każdej zmianie wybranej opcji ustaw wskaźnik w nowym miejscu
  useLayoutEffect(() => {
    updateIndicator();
  }, [value, options]);

  // Ustaw wskaźnik jeszcze raz, gdy zmienią się wymiary kontrolki lub przycisków
  // (zmiana okna, pokazanie ukrytego widoku, załadowanie czcionek)
  useLayoutEffect(() => {
    const control = controlRef.current;
    if (!control) return;

    const resizeObserver = new ResizeObserver(updateIndicator);
    resizeObserver.observe(control);
    control
      .querySelectorAll(".segmented-control__button")
      .forEach((button) => resizeObserver.observe(button));

    document.fonts.ready.then(updateIndicator);

    return () => resizeObserver.disconnect();
  }, [options]);

  return (
    <div
      ref={controlRef}
      className={`segmented-control ${className}`.trim()}
      role="group"
      aria-label={ariaLabel}
    >
      <span
        ref={indicatorRef}
        className="segmented-control__indicator"
        aria-hidden="true"
      ></span>

      {options.map((option) => (
        <button
          key={option.value}
          className={`segmented-control__button${
            option.value === value ? " is-active" : ""
          }`}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.content}
        </button>
      ))}
    </div>
  );
}
