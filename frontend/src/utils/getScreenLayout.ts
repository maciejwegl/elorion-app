import type { ComponentState, ScreenLayout } from "../types/layouts-types";

export function getScreenState(): ComponentState {
  const { innerWidth: width, innerHeight: height } = window;

  const screenLayout: ScreenLayout =
    width < 660 || height < 500
      ? "mobile"
      : width < 1200
        ? "tablet"
        : "desktop";

  return {
    screenLayout,
    open: screenLayout === "desktop",
    canToggle: width >= 790 && height >= 500,
  };
}
