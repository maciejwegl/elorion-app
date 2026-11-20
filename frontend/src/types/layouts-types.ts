export type ScreenLayout = "mobile" | "tablet" | "desktop";

export type ComponentState = {
  screenLayout: ScreenLayout;
  open: boolean;
  canToggle: boolean;
};
