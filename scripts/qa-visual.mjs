import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve, join, relative } from 'node:path';
import { createServer as createNetServer } from 'node:net';
import { chromium } from '@playwright/test';
import { preview } from 'vite';

const root = resolve(import.meta.dirname, '..');
const outputDirectory = join(root, 'test-results', 'visual-review');
const locales = ['en', 'pl'];
const themes = [
  { id: 'nightfall', inactiveId: 'quiet-studio', colorScheme: 'dark' },
  { id: 'quiet-studio', inactiveId: 'nightfall', colorScheme: 'light' },
];
const viewports = [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
];

async function findFreePort() {
  const listener = createNetServer();
  await new Promise((resolveListen, reject) => {
    listener.once('error', reject);
    listener.listen(0, '127.0.0.1', resolveListen);
  });
  const address = listener.address();
  if (!address || typeof address === 'string') throw new Error('Could not reserve a local port.');
  await new Promise((resolveClose, reject) => {
    listener.close((error) => (error ? reject(error) : resolveClose()));
  });
  return address.port;
}

async function artworkPaths(page, themeId) {
  return page.locator('.theme-art').evaluateAll((elements, activeTheme) => {
    const sources = elements.flatMap((element) => {
      const value = element.style.getPropertyValue(`--art-${activeTheme}`);
      return [...value.matchAll(/url\((?:"([^"]+)"|'([^']+)'|([^)]*))\)/gi)].map(
        (match) => match[1] ?? match[2] ?? match[3]?.trim(),
      );
    });
    return [...new Set(sources)];
  }, themeId);
}

async function loadDeferredArtwork(page) {
  await page.evaluate(async () => {
    const step = Math.max(300, Math.floor(globalThis.innerHeight * 0.8));
    for (let position = 0; position < document.documentElement.scrollHeight; position += step) {
      globalThis.scrollTo(0, position);
      await new Promise((resolveFrame) =>
        globalThis.requestAnimationFrame(() => globalThis.requestAnimationFrame(resolveFrame)),
      );
    }
    globalThis.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((resolveFrame) =>
      globalThis.requestAnimationFrame(() => globalThis.requestAnimationFrame(resolveFrame)),
    );
  });
  const deferred = page.locator('.theme-art[data-art-ready="false"]');
  const deferredCount = await deferred.count();
  for (let index = 0; index < deferredCount; index += 1) {
    const artwork = deferred.nth(index);
    await artwork.scrollIntoViewIfNeeded();
    await page.evaluate(
      () =>
        new Promise((resolveFrame) =>
          globalThis.requestAnimationFrame(() => globalThis.requestAnimationFrame(resolveFrame)),
        ),
    );
  }
  const pending = await page.locator('.theme-art[data-art-ready="false"]').evaluateAll((elements) =>
    elements.map((element) => ({
      className: element.className,
      bounds: element.getBoundingClientRect().toJSON(),
      parent: element.parentElement?.className,
    })),
  );
  assert.deepEqual(
    pending,
    [],
    `Some deferred artwork never intersected the viewport: ${JSON.stringify(pending)}`,
  );
}

async function decodeArtwork(page, paths) {
  return page.evaluate(async (assetPaths) => {
    return Promise.all(
      assetPaths.map(async (assetPath) => {
        const image = new Image();
        image.src = assetPath;
        await image.decode();
        return { path: assetPath, width: image.naturalWidth, height: image.naturalHeight };
      }),
    );
  }, paths);
}

async function imageAssetInventory() {
  const assetRoot = join(root, 'dist', 'assets');
  const findImages = async (directory) => {
    const entries = await readdir(directory, { withFileTypes: true });
    const nested = await Promise.all(
      entries.map((entry) => {
        const path = join(directory, entry.name);
        return entry.isDirectory() ? findImages(path) : [path];
      }),
    );
    return nested.flat().filter((path) => /\.(?:png|webp|svg)$/i.test(path));
  };

  const files = await Promise.all(
    (await findImages(assetRoot)).map(async (path) => {
      const contents = await readFile(path);
      return {
        path: `/${relative(join(root, 'dist'), path).replaceAll('\\', '/')}`,
        bytes: contents.byteLength,
        sha256: createHash('sha256').update(contents).digest('hex'),
      };
    }),
  );
  const byHash = new Map();
  for (const file of files) {
    const duplicates = byHash.get(file.sha256) ?? [];
    duplicates.push(file.path);
    byHash.set(file.sha256, duplicates);
  }

  return {
    files: files.sort((first, second) => first.path.localeCompare(second.path)),
    duplicateContentGroups: [...byHash.values()].filter((paths) => paths.length > 1),
  };
}

const port = await findFreePort();
const previewOrigin = `http://127.0.0.1:${port}`;
const server = await preview({
  configFile: join(root, 'vite.config.ts'),
  root,
  preview: { host: '127.0.0.1', port, strictPort: true },
  logLevel: 'error',
});
let browser;

try {
  browser = await chromium.launch({ headless: true });
  await mkdir(outputDirectory, { recursive: true });
  const captures = [];
  const projectShowcaseCaptures = [];
  const imageAssets = await imageAssetInventory();

  for (const theme of themes) {
    for (const locale of locales) {
      for (const viewport of viewports) {
        const context = await browser.newContext({
          viewport,
          deviceScaleFactor: 1,
          colorScheme: theme.colorScheme,
          reducedMotion: 'reduce',
        });
        const page = await context.newPage();
        await page.addInitScript(() => {
          window.__devPortfolioQaVitals = {
            largestContentfulPaintMs: null,
            cumulativeLayoutShift: 0,
            currentShiftWindowStart: null,
            currentShiftWindowEnd: null,
            currentShiftWindowValue: 0,
          };

          try {
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) {
                window.__devPortfolioQaVitals.largestContentfulPaintMs = entry.startTime;
              }
            }).observe({ type: 'largest-contentful-paint', buffered: true });
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) {
                if (entry.hadRecentInput) continue;
                const vitals = window.__devPortfolioQaVitals;
                if (
                  vitals.currentShiftWindowStart === null ||
                  entry.startTime - vitals.currentShiftWindowEnd >= 1000 ||
                  entry.startTime - vitals.currentShiftWindowStart >= 5000
                ) {
                  vitals.currentShiftWindowStart = entry.startTime;
                  vitals.currentShiftWindowValue = entry.value;
                } else {
                  vitals.currentShiftWindowValue += entry.value;
                }
                vitals.currentShiftWindowEnd = entry.startTime;
                vitals.cumulativeLayoutShift = Math.max(
                  vitals.cumulativeLayoutShift,
                  vitals.currentShiftWindowValue,
                );
              }
            }).observe({ type: 'layout-shift', buffered: true });
          } catch {
            // Unsupported performance entries remain null in the local report.
          }
        });
        const runtimeErrors = [];
        const assetFailures = [];
        const externalRequests = [];
        const resourceFailures = [];
        const imageRequests = [];
        const imageResponses = [];
        page.on('pageerror', (error) => runtimeErrors.push(error.message));
        page.on('console', (message) => {
          if (message.type() === 'error') runtimeErrors.push(message.text());
        });
        page.on('request', (request) => {
          const requestUrl = new URL(request.url());
          if (requestUrl.origin !== previewOrigin) externalRequests.push(requestUrl.href);
          if (
            requestUrl.pathname.startsWith('/assets/') &&
            /\.(?:webp|png|svg)$/i.test(requestUrl.pathname)
          ) {
            imageRequests.push(requestUrl.pathname);
          }
        });
        page.on('response', (assetResponse) => {
          const responseUrl = new URL(assetResponse.url());
          if (assetResponse.status() >= 400) {
            resourceFailures.push(`${responseUrl.pathname} returned ${assetResponse.status()}`);
          }
          if (!responseUrl.pathname.startsWith('/assets/')) return;
          if (/\.(?:webp|png|svg)$/i.test(responseUrl.pathname)) imageResponses.push(assetResponse);
          if (assetResponse.status() >= 400) {
            assetFailures.push(`${responseUrl.pathname} returned ${assetResponse.status()}`);
          }
        });
        page.on('requestfailed', (request) => {
          const requestUrl = new URL(request.url());
          resourceFailures.push(`${requestUrl.pathname} failed to load`);
          if (requestUrl.pathname.startsWith('/assets/')) {
            assetFailures.push(`${requestUrl.pathname} failed to load`);
          }
        });

        if (theme.id === 'quiet-studio') {
          await page.addInitScript((themeId) => {
            window.localStorage.setItem('devportfolio.theme.v1', themeId);
          }, theme.id);
        }

        const response = await page.goto(`http://127.0.0.1:${port}/${locale}/`, {
          waitUntil: 'load',
        });
        assert.equal(
          response?.status(),
          200,
          `${theme.id}/${locale} route did not return HTTP 200.`,
        );
        await page.waitForFunction(
          (themeId) =>
            document.documentElement.dataset.theme === themeId &&
            [...document.querySelectorAll('.theme-switcher button')].some(
              (button) =>
                button.textContent?.trim() ===
                  (themeId === 'nightfall' ? 'Nightfall' : 'Quiet Studio') &&
                button.getAttribute('aria-pressed') === 'true',
            ),
          theme.id,
        );
        assert.equal(await page.locator('html').getAttribute('lang'), locale);
        assert.equal(await page.locator('html').getAttribute('data-theme'), theme.id);
        assert.equal(await page.locator('.theme-switcher button[aria-pressed="true"]').count(), 1);
        assert.equal(await page.locator('img[src*="/assets/portraits/"]').count(), 0);

        let coldPerformance = null;
        if (locale === 'en' && [390, 1440].includes(viewport.width)) {
          await page.waitForLoadState('networkidle');
          await page.evaluate(() => document.fonts.ready);
          await page.evaluate(
            () =>
              new Promise((resolveFrame) =>
                requestAnimationFrame(() => requestAnimationFrame(resolveFrame)),
              ),
          );
          coldPerformance = await page.evaluate(() => {
            const resources = performance.getEntriesByType('resource');
            const categories = {
              css: { requestCount: 0, transferBytes: 0, encodedBytes: 0 },
              javascript: { requestCount: 0, transferBytes: 0, encodedBytes: 0 },
              images: { requestCount: 0, transferBytes: 0, encodedBytes: 0 },
              fonts: { requestCount: 0, transferBytes: 0, encodedBytes: 0 },
              other: { requestCount: 0, transferBytes: 0, encodedBytes: 0 },
            };
            for (const entry of resources) {
              const pathname = new URL(entry.name).pathname;
              const category = /\.css$/i.test(pathname)
                ? 'css'
                : /\.m?js$/i.test(pathname)
                  ? 'javascript'
                  : /\.(?:png|webp|svg|jpe?g|avif)$/i.test(pathname)
                    ? 'images'
                    : /\.(?:woff2?|ttf|otf)$/i.test(pathname)
                      ? 'fonts'
                      : 'other';
              categories[category].requestCount += 1;
              categories[category].transferBytes += entry.transferSize;
              categories[category].encodedBytes += entry.encodedBodySize;
            }
            const blockingScripts = [...document.querySelectorAll('script[src]')]
              .filter((script) => !script.async && !script.defer && script.type !== 'module')
              .map((script) => new URL(script.src).pathname);
            const blockingStylesheets = [
              ...document.querySelectorAll('link[rel~="stylesheet"][href]'),
            ]
              .filter((link) => !link.media || link.media === 'all')
              .map((link) => new URL(link.href).pathname);
            return {
              largestContentfulPaintMs: window.__devPortfolioQaVitals.largestContentfulPaintMs,
              cumulativeLayoutShift: window.__devPortfolioQaVitals.cumulativeLayoutShift,
              resourceBytesByCategory: categories,
              blockingScripts,
              blockingStylesheets,
            };
          });
        }

        const skipLink = page.locator('.skip-link');
        await page.evaluate(() => {
          if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        });
        const hiddenSkipLink = await skipLink.evaluate((element) => ({
          focused: document.activeElement === element,
          bounds: element.getBoundingClientRect().toJSON(),
        }));
        assert.equal(hiddenSkipLink.focused, false);
        assert.ok(
          hiddenSkipLink.bounds.bottom <= 0,
          `${theme.id}/${locale} skip link should stay offscreen until keyboard focus.`,
        );
        await page.keyboard.press('Tab');
        await page.waitForTimeout(200);
        const focusedSkipLink = await skipLink.evaluate((element) => ({
          focused: document.activeElement === element,
          bounds: element.getBoundingClientRect().toJSON(),
        }));
        assert.equal(
          focusedSkipLink.focused,
          true,
          `${theme.id}/${locale} skip link must be first in tab order.`,
        );
        assert.ok(
          focusedSkipLink.bounds.top >= 0 && focusedSkipLink.bounds.bottom <= viewport.height,
          `${theme.id}/${locale} skip link must be visible when keyboard focused.`,
        );
        await skipLink.evaluate((element) => element.blur());
        await page.waitForTimeout(180);

        const selectedArtworkPaths = await artworkPaths(page, theme.id);
        const inactiveArtworkPaths = await artworkPaths(page, theme.inactiveId);
        assert.ok(selectedArtworkPaths.length > 0, `${theme.id} has no registered artwork paths.`);
        const inactiveOnlyPaths = inactiveArtworkPaths.filter(
          (assetPath) => !selectedArtworkPaths.includes(assetPath),
        );
        await page.waitForLoadState('networkidle');
        const initialImageRequests = [...new Set(imageRequests)];
        assert.deepEqual(
          initialImageRequests.filter((assetPath) => inactiveOnlyPaths.includes(assetPath)),
          [],
          `${theme.id} initial load requested assets from the inactive theme.`,
        );
        const initialImageResponses = [...imageResponses];
        const inactiveThemeImageRequests = initialImageRequests.filter((assetPath) =>
          inactiveOnlyPaths.includes(assetPath),
        );
        let switchInducedInactiveImageRequests = [];
        let themeSwitchDurationsMs = null;
        if (coldPerformance) {
          themeSwitchDurationsMs = [];
          for (const targetTheme of [theme.inactiveId, theme.id]) {
            const duration = await page.evaluate(async (themeId) => {
              const label = themeId === 'nightfall' ? 'Nightfall' : 'Quiet Studio';
              const button = [...document.querySelectorAll('.theme-switcher button')].find(
                (candidate) => candidate.textContent?.trim() === label,
              );
              if (!(button instanceof HTMLButtonElement)) {
                throw new Error(`Could not find the ${label} theme control.`);
              }
              const startTime = performance.now();
              button.click();
              await new Promise((resolveFrame) =>
                requestAnimationFrame(() => requestAnimationFrame(resolveFrame)),
              );
              return performance.now() - startTime;
            }, targetTheme);
            await page.waitForFunction(
              (themeId) => document.documentElement.dataset.theme === themeId,
              targetTheme,
            );
            themeSwitchDurationsMs.push({
              to: targetTheme,
              duration,
            });
          }
          await page.waitForLoadState('networkidle');
          switchInducedInactiveImageRequests = [...new Set(imageRequests)].filter((assetPath) =>
            inactiveOnlyPaths.includes(assetPath),
          );
          await page.evaluate(() => {
            if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
          });
          await page.mouse.move(0, 0);
          coldPerformance.resourceFailures = [...resourceFailures];
          assert.deepEqual(resourceFailures, [], `${theme.id}/${locale} had resource failures.`);
          assert.deepEqual(externalRequests, [], `${theme.id}/${locale} made an external request.`);
        }

        const heroCopy = page.locator('.hero-copy');
        const heroSection = page.locator('.hero-section');
        const workspace = page.locator('.hero-workspace');
        await heroCopy.waitFor({ state: 'visible' });
        await page.evaluate(() => document.fonts.ready);
        await page.evaluate(
          () =>
            new Promise((resolveFrame) =>
              requestAnimationFrame(() => requestAnimationFrame(resolveFrame)),
            ),
        );
        const heroBounds = await heroSection.evaluate((element) =>
          element.getBoundingClientRect().toJSON(),
        );
        await workspace.waitFor({ state: 'visible' });
        const copyBounds = await heroCopy.evaluate((element) =>
          element.getBoundingClientRect().toJSON(),
        );
        const workspaceBounds = await workspace.evaluate((element) =>
          element.getBoundingClientRect().toJSON(),
        );
        const ctaBounds = await heroCopy
          .getByRole('link', { name: locale === 'en' ? 'View projects' : 'Zobacz projekty' })
          .evaluate((element) => element.getBoundingClientRect().toJSON());
        assert.ok(
          ctaBounds.top >= heroBounds.top && ctaBounds.bottom <= heroBounds.bottom,
          `${theme.id}/${locale} hero CTA must remain inside the hero section. ` +
            `Hero: ${JSON.stringify(heroBounds)}; CTA: ${JSON.stringify(ctaBounds)}`,
        );

        await loadDeferredArtwork(page);
        const decodedArtwork = await decodeArtwork(page, selectedArtworkPaths);
        assert.ok(
          decodedArtwork.every((asset) => asset.width > 0 && asset.height > 0),
          `${theme.id}/${locale} has artwork that did not decode.`,
        );
        await page.waitForLoadState('networkidle');
        assert.deepEqual(
          [...new Set(imageRequests)].filter(
            (assetPath) =>
              inactiveOnlyPaths.includes(assetPath) &&
              !switchInducedInactiveImageRequests.includes(assetPath),
          ),
          [],
          `${theme.id} loaded inactive artwork outside the explicit theme-switch measurement.`,
        );
        assert.deepEqual(
          assetFailures,
          [],
          `${theme.id}/${locale} has a missing local artwork asset.`,
        );
        assert.deepEqual(externalRequests, [], `${theme.id}/${locale} made an external request.`);
        await page.evaluate(() => globalThis.document.fonts.ready);
        await page.evaluate(
          () =>
            new Promise((resolveFrame) =>
              globalThis.requestAnimationFrame(() =>
                globalThis.requestAnimationFrame(resolveFrame),
              ),
            ),
        );
        assert.deepEqual(runtimeErrors, [], `${theme.id}/${locale} page logged a browser error.`);

        const initialImageBytes = await Promise.all(
          initialImageResponses.map(async (assetResponse) => {
            try {
              return (await assetResponse.body()).byteLength;
            } catch {
              return 0;
            }
          }),
        ).then((sizes) => sizes.reduce((total, size) => total + size, 0));
        assert.ok(
          initialImageBytes <= 1.5 * 1024 * 1024,
          `${theme.id} cold initial image transfer exceeded 1.5 MiB (${initialImageBytes} bytes).`,
        );

        await page.evaluate(() => globalThis.scrollTo(0, 0));
        const filename = `${theme.id}-${locale}-${viewport.width}x${viewport.height}.png`;
        await page.screenshot({
          path: join(outputDirectory, filename),
          fullPage: true,
          animations: 'disabled',
          caret: 'hide',
        });
        if (viewport.width === 1440) {
          const firstProject = page.locator('.project-card').first();
          await firstProject.scrollIntoViewIfNeeded();
          await page.waitForFunction(
            () => document.querySelector('.project-card-illustration')?.dataset.artReady === 'true',
          );
          const firstRowFilename = `${theme.id}-${locale}-projects-first-row.png`;
          await page.screenshot({
            path: join(outputDirectory, firstRowFilename),
            fullPage: false,
            animations: 'disabled',
            caret: 'hide',
          });

          const finalProject = page.locator('.project-card').last();
          await finalProject.scrollIntoViewIfNeeded();
          await page.waitForFunction(
            () =>
              [...document.querySelectorAll('.project-card-illustration')].at(-1)?.dataset
                .artReady === 'true',
          );
          const finalRowFilename = `${theme.id}-${locale}-projects-final-row.png`;
          await page.screenshot({
            path: join(outputDirectory, finalRowFilename),
            fullPage: false,
            animations: 'disabled',
            caret: 'hide',
          });
          projectShowcaseCaptures.push({
            theme: theme.id,
            locale,
            ...viewport,
            firstRowFilename,
            finalRowFilename,
          });
          await page.evaluate(() => globalThis.scrollTo(0, 0));
        }
        captures.push({
          filename,
          theme: theme.id,
          locale,
          ...viewport,
          heroCopy: copyBounds,
          workspace: workspaceBounds,
          coldPerformance,
          themeSwitchDurationsMs,
          initialImageBytes,
          initialImageRequests,
          switchInducedInactiveImageRequests,
          decodedArtwork,
          externalRequests,
          inactiveThemeImageRequests,
        });
        await context.close();
        console.log(`Captured ${join(outputDirectory, filename)}`);
      }
    }
  }

  await writeFile(
    join(outputDirectory, 'manifest.json'),
    `${JSON.stringify(
      {
        chromiumVersion: browser.version(),
        nodeVersion: process.version,
        platform: process.platform,
        architecture: process.arch,
        cacheProfile: 'fresh browser context per capture; no throttling; local production preview',
        deviceScaleFactor: 1,
        reducedMotion: 'reduce',
        imageAssets,
        captures,
        projectShowcaseCaptures,
      },
      null,
      2,
    )}\n`,
    'utf8',
  );
  console.log(`Visual review captures are in ${outputDirectory}.`);
} finally {
  await browser?.close();
  await new Promise((resolveClose, reject) => {
    server.httpServer.close((error) => (error ? reject(error) : resolveClose()));
    server.httpServer.closeAllConnections?.();
  });
}
