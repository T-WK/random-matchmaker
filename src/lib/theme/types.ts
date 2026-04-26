export type ThemeColors = {
  pageBackground: string;
  surfaceBackground: string;
  canvasBackground: string;
  primaryButton: string;
  secondaryButton: string;
  bracketCard: string;
  bracketCardActive: string;
  bracketLine: string;
  headerBackground: string;
  winnerOverlayBackground: string;
  winnerAccent: string;
  textPrimary: string;
  textSecondary: string;
  textOnAccent: string;
};

export type ThemePreset = {
  id: string;
  name: string;
  colors: ThemeColors;
};
