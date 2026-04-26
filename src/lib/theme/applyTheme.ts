import type { ThemeColors, ThemePreset } from '$lib/theme/types';

const COLOR_VARIABLES: Record<keyof ThemeColors, string> = {
  pageBackground: '--color-page-bg',
  surfaceBackground: '--color-surface-bg',
  canvasBackground: '--color-canvas-bg',
  primaryButton: '--color-primary-button',
  secondaryButton: '--color-secondary-button',
  bracketCard: '--color-bracket-card',
  bracketCardActive: '--color-bracket-card-active',
  bracketLine: '--color-bracket-line',
  headerBackground: '--color-header-bg',
  winnerOverlayBackground: '--color-winner-overlay-bg',
  winnerAccent: '--color-winner-accent',
  textPrimary: '--color-text-primary',
  textSecondary: '--color-text-secondary',
  textOnAccent: '--color-text-on-accent'
};

const RGB_VARIABLES: Partial<Record<keyof ThemeColors, string>> = {
  pageBackground: '--color-page-bg-rgb',
  surfaceBackground: '--color-surface-bg-rgb',
  canvasBackground: '--color-canvas-bg-rgb',
  primaryButton: '--color-primary-button-rgb',
  secondaryButton: '--color-secondary-button-rgb',
  bracketCard: '--color-bracket-card-rgb',
  bracketCardActive: '--color-bracket-card-active-rgb',
  bracketLine: '--color-bracket-line-rgb',
  headerBackground: '--color-header-bg-rgb',
  winnerOverlayBackground: '--color-winner-overlay-bg-rgb',
  winnerAccent: '--color-winner-accent-rgb',
  textPrimary: '--color-text-primary-rgb',
  textSecondary: '--color-text-secondary-rgb',
  textOnAccent: '--color-text-on-accent-rgb'
};

function hexToRgbChannels(hex: string): string {
  const normalized = hex.replace('#', '');
  const value =
    normalized.length === 3
      ? normalized
          .split('')
          .map((character) => `${character}${character}`)
          .join('')
      : normalized;

  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);

  return `${red}, ${green}, ${blue}`;
}

export function applyTheme(theme: ThemePreset, target: HTMLElement = document.documentElement): void {
  target.dataset.theme = theme.id;

  Object.entries(COLOR_VARIABLES).forEach(([key, variableName]) => {
    const colorKey = key as keyof ThemeColors;
    const color = theme.colors[colorKey];
    target.style.setProperty(variableName, color);

    const rgbVariableName = RGB_VARIABLES[colorKey];
    if (rgbVariableName) {
      target.style.setProperty(rgbVariableName, hexToRgbChannels(color));
    }
  });
}
