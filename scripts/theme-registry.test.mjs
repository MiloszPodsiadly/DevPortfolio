import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { THEME_ASSETS, THEME_IDS, THEME_REGISTRY } from '../src/theme/theme.ts';

const themeStyles = readFileSync('src/styles/theme-tokens.css', 'utf8').toLowerCase();
const expectedProjectSlugs = [
  'fraud-detection-platform',
  'stockrescue-ai',
  'toolycity',
  'chess-project',
  'library',
];

function registeredAssets(themeAssets) {
  return [
    themeAssets.scene.backdrop,
    themeAssets.scene.workspace,
    ...Object.values(themeAssets.projects),
    ...Object.values(themeAssets.profile),
    ...Object.values(themeAssets.interests),
    ...Object.values(themeAssets.social),
  ];
}

function assetPaths(asset) {
  const srcSetPaths = asset.srcSet?.split(',').map((source) => source.trim().split(/\s+/)[0]) ?? [];
  return [...new Set([asset.src, ...srcSetPaths])];
}

describe('theme registry and CSS tokens stay aligned', () => {
  it('defines semantic tokens and color scheme for both themes', () => {
    for (const themeId of THEME_IDS) {
      const theme = THEME_REGISTRY[themeId];
      expect(themeStyles).toContain(`:root[data-theme='${themeId}']`);
      expect(themeStyles).toContain(`color-scheme: ${theme.colorScheme};`);
      expect(themeStyles).toContain(
        `--theme-page-background: ${theme.tokens.colors.pageBackground.toLowerCase()};`,
      );
      expect(themeStyles).toContain(
        `--theme-surface: ${theme.tokens.colors.surface.toLowerCase()};`,
      );
      expect(themeStyles).toContain(
        `--theme-surface-elevated: ${theme.tokens.colors.elevatedSurface.toLowerCase()};`,
      );
      expect(themeStyles).toContain(
        `--theme-text-primary: ${theme.tokens.colors.primaryText.toLowerCase()};`,
      );
      expect(themeStyles).toContain(
        `--theme-text-muted: ${theme.tokens.colors.mutedText.toLowerCase()};`,
      );
      expect(themeStyles).toContain(`--theme-accent: ${theme.tokens.colors.accent.toLowerCase()};`);
      expect(themeStyles).toContain(`--theme-border: ${theme.tokens.colors.border.toLowerCase()};`);
      expect(themeStyles).toContain(`--theme-focus: ${theme.tokens.colors.focus.toLowerCase()};`);
      expect(themeStyles).toContain(`--theme-shadow: ${theme.tokens.colors.shadow.toLowerCase()};`);
    }
  });

  it('keeps semantic artwork roles complete and backed by local supported assets', () => {
    for (const themeId of THEME_IDS) {
      const assets = THEME_ASSETS[themeId];
      expect(Object.keys(assets.projects)).toEqual(expectedProjectSlugs);
      expect(Object.keys(assets.profile).sort()).toEqual(['about', 'technologies']);
      expect(Object.keys(assets.interests).sort()).toEqual([
        'games',
        'science-fantasy',
        'technology',
      ]);
      expect(Object.keys(assets.social).sort()).toEqual(['github', 'linkedin']);

      for (const asset of registeredAssets(assets)) {
        expect(asset.width).toBeGreaterThan(0);
        expect(asset.height).toBeGreaterThan(0);
        for (const assetPath of assetPaths(asset)) {
          expect(assetPath).toMatch(/^\/assets\//);
          expect(assetPath).toMatch(/\.(?:webp|png|svg)$/i);
          expect(existsSync(resolve('public', `.${assetPath}`))).toBe(true);
        }
        if (asset.srcSet) {
          expect(asset.sizes).toBeTruthy();
          expect(asset.srcSet.split(',').length).toBeGreaterThanOrEqual(2);
        }
      }
    }
  });

  it('does not ship the former generated social logo emblems', () => {
    expect(existsSync(resolve('public/assets/social/github-emblem.webp'))).toBe(false);
    expect(existsSync(resolve('public/assets/social/linkedin-emblem.webp'))).toBe(false);
  });
});
