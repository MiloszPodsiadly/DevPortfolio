import { describe, expect, it } from 'vitest';
import {
  DEFAULT_THEME,
  THEME_ASSETS,
  THEME_IDS,
  THEME_REGISTRY,
  THEME_STORAGE_KEY,
  isThemeId,
  resolveTheme,
  type ThemeAssetRegistry,
  type ThemeId,
} from './theme';

const requiredProjectSlugs = [
  'fraud-detection-platform',
  'stockrescue-ai',
  'toolycity',
  'chess-project',
  'library',
] as const;
const requiredInterestIds = ['games', 'science-fantasy', 'technology'] as const;
const requiredSocialIds = ['github', 'linkedin'] as const;

describe('shared theme architecture', () => {
  it('accepts only Nightfall and Quiet Studio and falls back deterministically', () => {
    expect(THEME_IDS).toEqual(['nightfall', 'quiet-studio']);
    expect(DEFAULT_THEME).toBe('nightfall');
    expect(THEME_STORAGE_KEY).toBe('devportfolio.theme.v1');
    expect(isThemeId('nightfall')).toBe(true);
    expect(isThemeId('quiet-studio')).toBe(true);
    expect(isThemeId('system')).toBe(false);
    expect(isThemeId(null)).toBe(false);
    expect(resolveTheme('unrecognized')).toBe(DEFAULT_THEME);
    expect(resolveTheme(null)).toBe(DEFAULT_THEME);
  });

  it('keeps registry metadata, color scheme and theme tokens complete', () => {
    expect(Object.keys(THEME_REGISTRY)).toEqual([...THEME_IDS]);
    for (const themeId of THEME_IDS) {
      const theme = THEME_REGISTRY[themeId];
      expect(theme.id).toBe(themeId);
      expect(['dark', 'light']).toContain(theme.colorScheme);
      expect(theme.themeColor).toMatch(/^#[\da-f]{6}$/i);
      for (const value of Object.values(theme.tokens.colors)) expect(value).not.toBe('');
      for (const value of Object.values(theme.tokens.radii)) expect(value).not.toBe('');
      for (const value of Object.values(theme.tokens.spacing)) expect(value).not.toBe('');
      for (const value of Object.values(theme.tokens.interaction)) expect(value).not.toBe('');
    }
  });

  it('provides local, dimensioned artwork for every semantic role in both themes', () => {
    const registries: Record<ThemeId, ThemeAssetRegistry> = THEME_ASSETS;
    for (const themeId of THEME_IDS) {
      const assets = registries[themeId];
      expect(Object.keys(assets.projects)).toEqual(requiredProjectSlugs);
      expect(Object.keys(assets.profile)).toEqual(['about', 'technologies']);
      expect(Object.keys(assets.interests)).toEqual(requiredInterestIds);
      expect(Object.keys(assets.social)).toEqual(requiredSocialIds);

      const allAssets = [
        ...Object.values(assets.scene),
        ...Object.values(assets.projects),
        ...Object.values(assets.profile),
        ...Object.values(assets.interests),
        ...Object.values(assets.social),
      ];
      for (const asset of allAssets) {
        expect(asset.src).toMatch(/^\/assets\/[a-z0-9/-]+\.(?:webp|png|svg)$/i);
        expect(asset.width).toBeGreaterThan(0);
        expect(asset.height).toBeGreaterThan(0);
        if (asset.srcSet) {
          expect(asset.srcSet).not.toMatch(/https?:\/\//i);
          expect(asset.srcSet).toMatch(/\.(?:webp|png|svg)\s+\d+w/i);
          expect(asset.sizes).toBeTruthy();
        }
      }
    }
  });

  it('exposes a narrow ThemeId type for state APIs', () => {
    const selected: ThemeId = 'quiet-studio';
    expect(isThemeId(selected)).toBe(true);
  });

  it('uses the official social mark variants for theme contrast', () => {
    expect(THEME_ASSETS.nightfall.social.github.src).toBe('/assets/social/github-mark-white.svg');
    expect(THEME_ASSETS['quiet-studio'].social.github.src).toBe(
      '/assets/social/github-mark-black.svg',
    );
    expect(THEME_ASSETS.nightfall.social.linkedin.src).toBe(
      '/assets/social/linkedin-in-square.png',
    );
    expect(THEME_ASSETS['quiet-studio'].social.linkedin.src).toBe(
      '/assets/social/linkedin-in-square.png',
    );
  });
});
