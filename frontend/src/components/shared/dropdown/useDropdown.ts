import { useEffect, useRef, type RefObject } from "react";
import { useState } from "react";

type UseDropdownResult = {
  isOpen: boolean;
  toggle: () => void;
  close: () => void;
  dropdownRef: RefObject<HTMLDivElement | null>;
};

const RESIZE_THRESHOLD: number = 80;

export function useDropdown(): UseDropdownResult {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  function toggle() {
    setIsOpen((prevIsOpen) => !prevIsOpen);
  }

  function close() {
    setIsOpen(false);
  }

  useEffect(() => {
    if (!isOpen) return;

    const widthWhenOpened = window.innerWidth;

    function handleClickOutside(event: MouseEvent) {
      const clickedElement = event?.target as Node;
      if (!dropdownRef.current?.contains(clickedElement)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    function handleResize() {
      if (Math.abs(window.innerWidth - widthWhenOpened) > RESIZE_THRESHOLD) {
        setIsOpen(false);
      }
    }

    document.addEventListener("click", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);

    return () => {
      document.removeEventListener("click", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [isOpen]);

  return { isOpen, toggle, close, dropdownRef };
}
