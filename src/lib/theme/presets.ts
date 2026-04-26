import type { ThemePreset } from '$lib/theme/types';

export const DEFAULT_THEME_ID = 'midnight-blue';

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'midnight-blue',
    name: 'Midnight Blue',
    colors: {
      pageBackground: '#0B1220',
      surfaceBackground: '#121B2B',
      canvasBackground: '#08111D',
      primaryButton: '#6C8DB8',
      secondaryButton: '#2A3446',
      bracketCard: '#182234',
      bracketCardActive: '#2B4F63',
      bracketLine: '#4B6B8F',
      headerBackground: '#121B2B',
      winnerOverlayBackground: '#162133',
      winnerAccent: '#8FAED0',
      textPrimary: '#D8E2F0',
      textSecondary: '#8C9AAF',
      textOnAccent: '#EAF2FF'
    }
  },
  {
    id: 'graphite-sand',
    name: 'Graphite Sand',
    colors: {
      pageBackground: '#151618',
      surfaceBackground: '#1E2024',
      canvasBackground: '#101214',
      primaryButton: '#8D8476',
      secondaryButton: '#2F3238',
      bracketCard: '#24272C',
      bracketCardActive: '#4B4A43',
      bracketLine: '#6C6A63',
      headerBackground: '#1E2024',
      winnerOverlayBackground: '#202328',
      winnerAccent: '#B8B0A3',
      textPrimary: '#DDD9D1',
      textSecondary: '#99958B',
      textOnAccent: '#F2F0EB'
    }
  },
  {
    id: 'slate-forest',
    name: 'Slate Forest',
    colors: {
      pageBackground: '#0E1514',
      surfaceBackground: '#16211F',
      canvasBackground: '#0A1110',
      primaryButton: '#6D8F86',
      secondaryButton: '#2D3836',
      bracketCard: '#1A2624',
      bracketCardActive: '#2E4C46',
      bracketLine: '#56766E',
      headerBackground: '#16211F',
      winnerOverlayBackground: '#182220',
      winnerAccent: '#9AB8AE',
      textPrimary: '#D7E3DD',
      textSecondary: '#92A29D',
      textOnAccent: '#EDF5F1'
    }
  },
  {
    id: 'dusty-teal',
    name: 'Dusty Teal',
    colors: {
      pageBackground: '#0B1518',
      surfaceBackground: '#132126',
      canvasBackground: '#081114',
      primaryButton: '#5F8C92',
      secondaryButton: '#2A373C',
      bracketCard: '#18262B',
      bracketCardActive: '#2D5058',
      bracketLine: '#4E757D',
      headerBackground: '#132126',
      winnerOverlayBackground: '#162228',
      winnerAccent: '#98BDC3',
      textPrimary: '#D4E3E5',
      textSecondary: '#8FA2A6',
      textOnAccent: '#E8F6F7'
    }
  },
  {
    id: 'muted-plum',
    name: 'Muted Plum',
    colors: {
      pageBackground: '#120F18',
      surfaceBackground: '#1B1624',
      canvasBackground: '#0D0A13',
      primaryButton: '#7D6D95',
      secondaryButton: '#312B3B',
      bracketCard: '#231D2D',
      bracketCardActive: '#4A3E59',
      bracketLine: '#6E617F',
      headerBackground: '#1B1624',
      winnerOverlayBackground: '#211A2A',
      winnerAccent: '#B8A9C8',
      textPrimary: '#DDD6E8',
      textSecondary: '#988FA8',
      textOnAccent: '#F4F0FA'
    }
  }
];

export function getThemePreset(id: string | null | undefined): ThemePreset {
  return THEME_PRESETS.find((preset) => preset.id === id) ?? THEME_PRESETS[0];
}
