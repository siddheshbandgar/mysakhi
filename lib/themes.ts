export type ThemeId =
  | 'dark'
  | 'light'
  | 'ocean'
  | 'ink'
  | 'stone'
  | 'dawn';

export type ThemeDef = {
  id: ThemeId;
  label: string;
  /** Used for sun/moon chrome and prefers-color-scheme fallbacks. */
  mode: 'dark' | 'light';
};

export const THEMES: ThemeDef[] = [
  { id: 'dark', label: 'Walnut', mode: 'dark' },
  { id: 'light', label: 'Paper', mode: 'light' },
  { id: 'ocean', label: 'Monsoon', mode: 'dark' },
  { id: 'ink', label: 'Ink', mode: 'dark' },
  { id: 'stone', label: 'Clay', mode: 'light' },
  { id: 'dawn', label: 'Dawn', mode: 'light' },
];

export const DEFAULT_THEME_ID: ThemeId = 'dark';

export function isThemeId(value: unknown): value is ThemeId {
  return THEMES.some(t => t.id === value);
}

export function themeMode(id: ThemeId): 'dark' | 'light' {
  return THEMES.find(t => t.id === id)?.mode ?? 'dark';
}
