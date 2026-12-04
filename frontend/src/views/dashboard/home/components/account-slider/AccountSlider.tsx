import "./account-slider.css";
import { useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { Account } from "../../../../../types/products-types";
import { AccountSlide } from "./AccountSlide";

export const IconChevronCompactLeft = () => (
  <svg
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M13 20l-3 -8l3 -8" />
  </svg>
);

export const IconChevronCompactRight = () => (
  <svg
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M11 4l3 8l-3 8" />
  </svg>
);

type AccountSliderProps = {
  accounts: Account[];
  owner: string;
  locale: string;
};

export function AccountSlider({ accounts, owner, locale }: AccountSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const sliderRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  // Pozycja scrolla trafia do CSS jako --p, a z niej wyliczamy aktywną kartę
  function handleScroll() {
    const track = trackRef.current;
    if (!track) return;

    const progress = track.scrollLeft / track.clientWidth;
    sliderRef.current?.style.setProperty("--p", String(progress));
    setActiveIndex(Math.round(progress));
  }

  function goTo(index: number) {
    const track = trackRef.current;
    if (!track) return;

    track.scrollTo({ left: index * track.clientWidth, behavior: "smooth" });
  }

  return (
    <div className="account-slider" ref={sliderRef}>
      <div
        className={`account-stack ${accounts.length > 1 ? "has-stack" : ""}`}
      >
        {accounts.map((account, index) => (
          <AccountSlide
            key={account.id}
            account={account}
            owner={owner}
            locale={locale}
            isActive={index === activeIndex}
            style={{ "--i": index } as CSSProperties}
          />
        ))}

        {activeIndex > 0 && (
          <button
            type="button"
            className="slider-arrow slider-arrow--prev"
            aria-label="Previous account"
            onClick={() => goTo(activeIndex - 1)}
          >
            <IconChevronCompactLeft />
          </button>
        )}

        {activeIndex < accounts.length - 1 && (
          <button
            type="button"
            className="slider-arrow slider-arrow--next"
            aria-label="Next account"
            onClick={() => goTo(activeIndex + 1)}
          >
            <IconChevronCompactRight />
          </button>
        )}
      </div>

      <div className="account-track" ref={trackRef} onScroll={handleScroll}>
        {accounts.map((account) => (
          <div className="account-page" key={account.id}></div>
        ))}
      </div>
    </div>
  );
}
