import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { DEFAULT_THEME, THEME_IDS, THEME_REGISTRY, THEME_STORAGE_KEY } from '../src/theme/theme.ts';

const bootstrapSource = readFileSync('public/theme-bootstrap.js', 'utf8');

function runBootstrap(storedTheme) {
  const dom = new JSDOM(
    '<!doctype html><html data-theme="nightfall"><head><meta name="theme-color" content="#070D20"></head><body></body></html>',
    { url: 'https://portfolio.test/', runScripts: 'outside-only' },
  );
  if (storedTheme !== undefined) {
    dom.window.localStorage.setItem(THEME_STORAGE_KEY, storedTheme);
  }
  dom.window.eval(bootstrapSource);
  return dom;
}

describe('pre-paint theme bootstrap', () => {
  it('matches the canonical storage key, theme ids, default and theme colors', () => {
    expect(bootstrapSource).toContain(`const storageKey = '${THEME_STORAGE_KEY}'`);
    expect(bootstrapSource).toContain(
      `const themeIds = [${THEME_IDS.map((themeId) => `'${themeId}'`).join(', ')}]`,
    );
    expect(bootstrapSource).toContain(`const defaultTheme = '${DEFAULT_THEME}'`);
    for (const [themeId, theme] of Object.entries(THEME_REGISTRY)) {
      const property = themeId === 'nightfall' ? themeId : `'${themeId}'`;
      expect(bootstrapSource).toContain(`${property}: '${theme.themeColor}'`);
    }
  });

  it('restores Quiet Studio and its theme color before the application hydrates', () => {
    const dom = runBootstrap('quiet-studio');

    expect(dom.window.document.documentElement.dataset.theme).toBe('quiet-studio');
    expect(dom.window.document.querySelector('meta[name="theme-color"]')?.content).toBe('#F5F3EF');
    dom.window.close();
  });

  it('falls back to Nightfall and clears malformed storage', () => {
    const dom = runBootstrap('system');

    expect(dom.window.document.documentElement.dataset.theme).toBe(DEFAULT_THEME);
    expect(dom.window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(dom.window.document.querySelector('meta[name="theme-color"]')?.content).toBe(
      THEME_REGISTRY[DEFAULT_THEME].themeColor,
    );
    dom.window.close();
  });

  it('keeps the static Nightfall fallback when localStorage is denied', () => {
    const dom = runBootstrap();
    Object.defineProperty(dom.window, 'localStorage', {
      configurable: true,
      get() {
        throw new dom.window.DOMException('Storage is disabled.', 'SecurityError');
      },
    });

    expect(() => dom.window.eval(bootstrapSource)).not.toThrow();
    expect(dom.window.document.documentElement.dataset.theme).toBe(DEFAULT_THEME);
    expect(dom.window.document.querySelector('meta[name="theme-color"]')?.content).toBe(
      THEME_REGISTRY[DEFAULT_THEME].themeColor,
    );
    dom.window.close();
  });
});
