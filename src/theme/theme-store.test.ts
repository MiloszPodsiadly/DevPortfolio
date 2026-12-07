import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_THEME, THEME_STORAGE_KEY } from './theme';
import { restoreStoredThemePreference, setActiveTheme } from './theme-store';

describe('theme preference storage', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.dataset.theme = DEFAULT_THEME;
    document.head.innerHTML = '<meta name="theme-color" content="#070D20">';
  });

  it('restores a validated saved theme and updates the browser theme color', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'quiet-studio');

    expect(restoreStoredThemePreference()).toBe('quiet-studio');
    expect(document.documentElement.dataset.theme).toBe('quiet-studio');
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      '#F5F3EF',
    );
  });

  it('uses Nightfall and removes an unknown saved value', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'system');

    expect(restoreStoredThemePreference()).toBe(DEFAULT_THEME);
    expect(document.documentElement.dataset.theme).toBe(DEFAULT_THEME);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it('persists only validated selections and rejects unknown values', () => {
    expect(setActiveTheme('quiet-studio')).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('quiet-studio');
    expect(setActiveTheme('system')).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('quiet-studio');
  });

  it('keeps restored Nightfall usable when localStorage reads are denied', () => {
    document.documentElement.dataset.theme = 'quiet-studio';
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage is disabled.', 'SecurityError');
    });

    expect(restoreStoredThemePreference()).toBe(DEFAULT_THEME);
    expect(document.documentElement.dataset.theme).toBe(DEFAULT_THEME);
  });

  it('keeps in-memory switching usable when localStorage writes are denied', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage is disabled.', 'SecurityError');
    });

    expect(setActiveTheme('quiet-studio')).toBe(true);
    expect(document.documentElement.dataset.theme).toBe('quiet-studio');
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      '#F5F3EF',
    );
  });
});
