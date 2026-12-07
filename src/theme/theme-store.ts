import {
  DEFAULT_THEME,
  THEME_REGISTRY,
  THEME_STORAGE_KEY,
  isThemeId,
  resolveTheme,
  type ThemeId,
} from './theme';

const listeners = new Set<() => void>();

export function getThemeSnapshot(): ThemeId {
  if (typeof document === 'undefined') return DEFAULT_THEME;
  return resolveTheme(document.documentElement.dataset.theme);
}

export function getServerThemeSnapshot(): ThemeId {
  return DEFAULT_THEME;
}

export function subscribeToTheme(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function applyThemeToDocument(theme: ThemeId): boolean {
  if (typeof document === 'undefined') return false;

  const changed = document.documentElement.dataset.theme !== theme;
  document.documentElement.dataset.theme = theme;
  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (themeColor) themeColor.content = THEME_REGISTRY[theme].themeColor;
  return changed;
}

function notifyThemeChange() {
  listeners.forEach((listener) => listener());
}

export function restoreStoredThemePreference(): ThemeId {
  if (typeof document === 'undefined') return DEFAULT_THEME;

  let storedTheme: string | null = null;
  try {
    storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (storedTheme !== null && !isThemeId(storedTheme)) {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    }
  } catch {
    // The default theme remains available when storage is disabled.
  }

  const theme = resolveTheme(storedTheme);
  if (applyThemeToDocument(theme)) notifyThemeChange();
  return theme;
}

export function setActiveTheme(value: unknown): boolean {
  if (!isThemeId(value) || typeof document === 'undefined') return false;

  const changed = applyThemeToDocument(value);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, value);
  } catch {
    // Theme changes remain available for this page when storage is disabled.
  }

  if (changed) notifyThemeChange();
  return true;
}
