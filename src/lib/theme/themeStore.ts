import { browser } from '$app/environment';
import { writable } from 'svelte/store';

import { applyTheme } from '$lib/theme/applyTheme';
import { DEFAULT_THEME_ID, getThemePreset } from '$lib/theme/presets';
import type { ThemePreset } from '$lib/theme/types';

export const THEME_STORAGE_KEY = 'tournament-theme';

const activeTheme = writable<ThemePreset>(getThemePreset(DEFAULT_THEME_ID));

function readStoredThemeId(): string {
  if (!browser) {
    return DEFAULT_THEME_ID;
  }

  return window.localStorage.getItem(THEME_STORAGE_KEY) ?? DEFAULT_THEME_ID;
}

function syncTheme(theme: ThemePreset, persist: boolean): void {
  activeTheme.set(theme);

  if (!browser) {
    return;
  }

  applyTheme(theme);

  if (persist) {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme.id);
  }
}

function initializeTheme(): ThemePreset {
  const storedId = readStoredThemeId();
  const theme = getThemePreset(storedId);
  syncTheme(theme, false);

  if (browser && storedId !== theme.id) {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme.id);
  }

  return theme;
}

function setTheme(id: string): void {
  syncTheme(getThemePreset(id), true);
}

if (browser) {
  initializeTheme();
}

export const themeStore = {
  subscribe: activeTheme.subscribe,
  initialize: initializeTheme,
  setTheme
};
