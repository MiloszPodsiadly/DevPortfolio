import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const styles = readFileSync('src/styles/globals.css', 'utf8');
const nightfallStyles = readFileSync('src/styles/nightfall.css', 'utf8');
const quietStudioStyles = readFileSync('src/styles/quiet-studio.css', 'utf8');
const canvasStyles = readFileSync('src/styles/portfolio-canvas.css', 'utf8');
const notFound = readFileSync('public/404.html', 'utf8');
const buildScript = readFileSync('scripts/build.mjs', 'utf8');

const themeTokens = [
  ['--color-night-950', '#070d20'],
  ['--color-night-900', '#0b1533'],
  ['--color-surface-800', '#101b3d'],
  ['--color-surface-700', '#17234b'],
  ['--color-electric-blue', '#4e8cff'],
  ['--color-ice-blue', '#70b7ff'],
  ['--color-nebula-violet', '#9568f9'],
  ['--color-lavender', '#b8a4ff'],
  ['--color-pink-glow', '#ff5ba7'],
  ['--color-text-primary', '#f4f7ff'],
  ['--color-text-muted', '#becbe8'],
  ['--color-border-night', 'rgba(142, 164, 255, 0.28)'],
];

function luminance(hex) {
  const channels = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const [red, green, blue] = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastRatio(foreground, background) {
  const values = [luminance(foreground), luminance(background)].sort(
    (first, second) => second - first,
  );
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function brightenHex(hex, factor) {
  return `#${[1, 3, 5]
    .map((offset) =>
      Math.min(255, Math.round(parseInt(hex.slice(offset, offset + 2), 16) * factor))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

describe('Blue/Violet Nightfall theme contract', () => {
  it('centralizes the approved palette in Tailwind 4 theme variables', () => {
    expect(styles).toMatch(/@theme\s*\{/);
    for (const [name, value] of themeTokens) {
      expect(styles).toContain(`${name}: ${value};`);
    }
  });

  it('keeps the former pink-first palette out of active page and build styles', () => {
    const activeSources = `${styles}\n${notFound}\n${buildScript}`.toLowerCase();
    for (const oldColor of [
      '#0b0613',
      '#180d27',
      '#ff2d96',
      '#a855f7',
      '#fbcfe8',
      '#faf7ff',
      '#c7bbd5',
    ]) {
      expect(activeSources).not.toContain(oldColor);
    }
  });

  it('uses AA contrast for body text, CTA gradient stops and the visible focus ring', () => {
    expect(contrastRatio('#F4F7FF', '#070D20')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#BECBE8', '#070D20')).toBeGreaterThanOrEqual(4.5);
    for (const buttonStop of ['#064C72', '#123D9F', '#4A2B9B', '#792B87']) {
      expect(contrastRatio('#F9FBFF', buttonStop)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio('#F9FBFF', brightenHex(buttonStop, 1.08))).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrastRatio('#70B7FF', '#070D20')).toBeGreaterThanOrEqual(3);
    expect(styles).toContain('outline: var(--focus-ring-width) solid var(--theme-focus);');
    expect(nightfallStyles).toContain('filter: brightness(1.08);');
    expect(canvasStyles).toContain(
      'background: linear-gradient(105deg, #064c72, #123d9f 54%, #4a2b9b 85%, #792b87);',
    );
  });
});

describe('Quiet Studio theme contrast contract', () => {
  it('uses AA contrast for normal and muted text, chips, links, controls and focus', () => {
    expect(contrastRatio('#202831', '#F5F3EF')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#52606B', '#F5F3EF')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#345C82', '#FFFFFF')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#394550', '#F5F7F8')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#394550', '#FFFFFF')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#394550', '#FFFFFF')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#FFFFFF', '#345C82')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#FFFFFF', '#294B6B')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#345C82', '#F5F3EF')).toBeGreaterThanOrEqual(3);

    const activeStyles = `${quietStudioStyles}\n${readFileSync('src/styles/theme-tokens.css', 'utf8')}`;
    for (const renderedColor of ['#202831', '#52606b', '#345c82', '#394550', '#294b6b']) {
      expect(activeStyles.toLowerCase()).toContain(renderedColor);
    }
  });
});
