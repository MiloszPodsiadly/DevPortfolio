import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const locales = [
  {
    locale: 'en',
    path: '/en/',
    introduction: 'I build applications',
    projectsCta: 'View projects',
    interestTitles: ['Games', 'Science & Fantasy', 'Technology'],
  },
  {
    locale: 'pl',
    path: '/pl/',
    introduction: 'Tworzę aplikacje',
    projectsCta: 'Zobacz projekty',
    interestTitles: ['Gry', 'Nauka i fantastyka', 'Technologia'],
  },
] as const;
const themeStorageKey = 'devportfolio.theme.v1';
type ThemeAtFirstPaint = { theme: string | null; color: string | null };
const responsiveSizes = [
  { width: 320, height: 568 },
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 640, height: 900 },
  { width: 768, height: 1024 },
  { width: 820, height: 900 },
  { width: 821, height: 900 },
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
] as const;
const projectRepositoryUrls = [
  'https://github.com/MiloszPodsiadly/fraud-detection-platform',
  'https://github.com/MiloszPodsiadly/StockRescue',
  'https://github.com/MiloszPodsiadly/ToolyCity',
  'https://github.com/MiloszPodsiadly/chess-project',
  'https://github.com/MiloszPodsiadly/Library',
] as const;

async function expectStaticPortfolio(page: Page, pageSpec: (typeof locales)[number]) {
  await expect(page.locator('html')).toHaveAttribute('lang', pageSpec.locale);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'nightfall');
  await expect(page.locator('html')).not.toHaveAttribute('data-theme-ready');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.intro-copy')).toContainText(pageSpec.introduction);
  await expect(page.locator('.theme-switcher')).toBeHidden();

  const languageLinks = page.locator('.language-nav a');
  await expect(languageLinks).toHaveCount(2);
  for (let index = 0; index < 2; index += 1) {
    await expect(languageLinks.nth(index)).toBeVisible();
  }
  expect(
    await languageLinks.evaluateAll((links) =>
      links.map((link) => (link as HTMLAnchorElement).href),
    ),
  ).toEqual([new URL('/pl/', page.url()).href, new URL('/en/', page.url()).href]);

  const cards = page.locator('.project-card');
  await expect(cards).toHaveCount(5);
  await expect(cards.locator('h3')).toHaveText([
    'Fraud Detection Platform',
    'StockRescue AI',
    'ToolyCity',
    'Chess Project',
    'Library',
  ]);
  for (let index = 0; index < projectRepositoryUrls.length; index += 1) {
    const card = cards.nth(index);
    const link = card.locator('.project-card-actions a');
    await expect(card).toBeVisible();
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', projectRepositoryUrls[index]);
    await expect(link).toHaveAttribute('target', '_blank');
    expect((await link.getAttribute('rel'))?.split(/\s+/)).toEqual(
      expect.arrayContaining(['noopener', 'noreferrer']),
    );
  }

  const socialLinks = page.locator('#social .social-links a');
  await expect(socialLinks).toHaveCount(2);
  const githubProfile = page.locator(
    '#social .social-links a[href="https://github.com/MiloszPodsiadly"]',
  );
  const linkedInProfile = page.locator(
    '#social .social-links a[href="https://www.linkedin.com/in/milosz-podsiadly/"]',
  );
  for (const profile of [githubProfile, linkedInProfile]) {
    await expect(profile).toBeVisible();
    await expect(profile).toHaveAttribute('target', '_blank');
    expect((await profile.getAttribute('rel'))?.split(/\s+/)).toEqual(
      expect.arrayContaining(['noopener', 'noreferrer']),
    );
  }
}

for (const pageSpec of locales) {
  test(`${pageSpec.locale} prerender, hydration, assets and mobile layout`, async ({ page }) => {
    const runtimeErrors: string[] = [];
    page.on('pageerror', (error) => runtimeErrors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') runtimeErrors.push(message.text());
      if (message.type() === 'warning' && /hydration|did not match/i.test(message.text())) {
        runtimeErrors.push(message.text());
      }
    });

    const assetResponses: number[] = [];
    page.on('response', (response) => {
      if (response.url().includes('/assets/')) assetResponses.push(response.status());
    });

    await page.setViewportSize({ width: 320, height: 760 });
    await page.goto(pageSpec.path);
    await expect(page).toHaveTitle(/Junior Software Developer/);
    await expect(page.locator('html')).toHaveAttribute('lang', pageSpec.locale);
    await expect(page.locator('h1')).toContainText('Junior Software Developer');
    await expect(page.locator('.intro-copy')).toContainText(pageSpec.introduction);
    await expect(page.locator('img[src*="/assets/portraits/"]')).toHaveCount(0);
    await expect(page.locator('.hero-workspace')).toBeVisible();
    await expect(page.locator('.project-card')).toHaveCount(5);
    await expect(page.locator('.project-card h3')).toHaveText([
      'Fraud Detection Platform',
      'StockRescue AI',
      'ToolyCity',
      'Chess Project',
      'Library',
    ]);
    await expect(
      page.locator('.project-card-actions a[target="_blank"][rel="noopener noreferrer"]'),
    ).toHaveCount(5);
    expect(
      await page
        .locator('.project-card-actions a')
        .evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href)),
    ).toEqual([
      'https://github.com/MiloszPodsiadly/fraud-detection-platform',
      'https://github.com/MiloszPodsiadly/StockRescue',
      'https://github.com/MiloszPodsiadly/ToolyCity',
      'https://github.com/MiloszPodsiadly/chess-project',
      'https://github.com/MiloszPodsiadly/Library',
    ]);
    const toolycityCard = page.locator('.project-card').filter({
      has: page.getByRole('heading', { name: 'ToolyCity' }),
    });
    await expect(toolycityCard.getByText('In development', { exact: true })).toHaveCount(0);
    await expect(toolycityCard.getByText('W trakcie rozwoju', { exact: true })).toHaveCount(0);
    await expect(toolycityCard.locator('a[href*="/tree/"]')).toHaveCount(0);
    for (const technology of ['TypeScript', 'React', 'MapLibre GL JS']) {
      await expect(toolycityCard.getByText(technology, { exact: true })).toBeVisible();
    }
    await expect(toolycityCard.locator('.technology-icon')).toHaveCount(13);
    await expect(page.locator('.interest-card h3')).toHaveText([...pageSpec.interestTitles]);
    await expect(page.locator('.interest-illustration')).toHaveCount(3);
    const interestArtwork = page.locator('.interest-illustration');
    for (let index = 0; index < (await interestArtwork.count()); index += 1) {
      const artwork = interestArtwork.nth(index);
      await artwork.scrollIntoViewIfNeeded();
      await expect(artwork).toHaveAttribute('data-art-ready', 'true');
    }
    await expect
      .poll(() =>
        page
          .locator('.interest-illustration')
          .evaluateAll((artwork) =>
            artwork.every((element) =>
              getComputedStyle(element).backgroundImage.includes('/assets/interests/'),
            ),
          ),
      )
      .toBe(true);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.getByRole('link', { name: pageSpec.projectsCta })).toHaveAttribute(
      'href',
      '#projects',
    );
    await expect(page.locator('a[href="#"]')).toHaveCount(0);
    await expect(page.locator('.mobile-menu-toggle')).toHaveCount(0);
    await expect(page.getByRole('navigation').getByRole('link')).toHaveCount(2);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('script[type="module"][src^="/assets/"]')).toHaveCount(1);
    await expect(page.locator('script[src="/theme-bootstrap.js"]')).toHaveCount(1);
    await expect(page.locator('link[rel="stylesheet"][href^="/assets/"]')).toHaveCount(1);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'nightfall');
    await expect(page.locator('html')).toHaveAttribute('data-theme-ready', 'true');

    await page.reload();
    await expect(page.locator('h1')).toContainText('Junior Software Developer');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
    expect(runtimeErrors).toEqual([]);
    expect(assetResponses.length).toBeGreaterThan(0);
    expect(assetResponses.every((status) => status < 400)).toBe(true);
  });

  test(`${pageSpec.locale} has no automated accessibility violations`, async ({ page }) => {
    await page.goto(pageSpec.path);

    for (const theme of ['nightfall', 'quiet-studio'] as const) {
      if (theme === 'quiet-studio') {
        await page.getByRole('button', { name: 'Quiet Studio' }).click();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      }

      for (const viewport of [
        { width: 1280, height: 720 },
        { width: 390, height: 844 },
      ]) {
        await page.setViewportSize(viewport);
        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations, `${pageSpec.locale}/${theme}/${viewport.width}`).toEqual([]);
      }
    }
  });

  test(`${pageSpec.locale} primary CTA keeps readable contrast across both themes`, async ({
    page,
  }) => {
    await page.goto(pageSpec.path);

    for (const theme of ['nightfall', 'quiet-studio'] as const) {
      if (theme === 'quiet-studio') {
        await page.getByRole('button', { name: 'Quiet Studio' }).click();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      }

      const cta = page.getByRole('link', {
        name: pageSpec.locale === 'en' ? 'View projects' : 'Zobacz projekty',
      });
      for (const state of ['rest', 'hover'] as const) {
        if (state === 'hover') await cta.hover();
        const contrast = await cta.evaluate((element) => {
          const colorChannels = (value: string) => {
            const match = value.match(/rgba?\(([^)]+)\)/i);
            if (!match) throw new Error(`Could not read rendered color: ${value}`);
            return match[1]
              .split(/[\s,/]+/)
              .filter(Boolean)
              .slice(0, 3)
              .map((channel) => Number.parseFloat(channel));
          };
          const style = getComputedStyle(element);
          const foreground = colorChannels(style.color);
          const gradientColors = [...style.backgroundImage.matchAll(/rgba?\(([^)]+)\)/gi)].map(
            (match) =>
              match[1]
                .split(/[\s,/]+/)
                .filter(Boolean)
                .slice(0, 3)
                .map((channel) => Number.parseFloat(channel)),
          );
          const stopColors = gradientColors.length
            ? gradientColors
            : [colorChannels(style.backgroundColor)];
          const samples = [...stopColors];
          for (let index = 0; index < stopColors.length - 1; index += 1) {
            for (let step = 1; step < 10; step += 1) {
              const progress = step / 10;
              samples.push(
                stopColors[index].map(
                  (channel, channelIndex) =>
                    channel + (stopColors[index + 1][channelIndex] - channel) * progress,
                ),
              );
            }
          }

          const brightness = Number(style.filter.match(/brightness\(([\d.]+)\)/)?.[1] ?? 1);
          const luminance = (channels: number[]) => {
            const [red, green, blue] = channels.map((channel) => {
              const srgb = Math.min(255, channel * brightness) / 255;
              return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
          };
          const foregroundLuminance = luminance(foreground);
          const ratios = samples.map((background) => {
            const backgroundLuminance = luminance(background);
            return (
              (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
              (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
            );
          });
          return {
            color: style.color,
            backgroundImage: style.backgroundImage,
            minimum: Math.min(...ratios),
          };
        });

        expect(
          contrast.minimum,
          `${pageSpec.locale}/${theme}/${state}: ${JSON.stringify(contrast)}`,
        ).toBeGreaterThanOrEqual(4.5);
      }

      await page.mouse.move(0, 0);
    }
  });

  test(`${pageSpec.locale} responsive grid and content fit across both themes`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 760 });
    await page.goto(pageSpec.path);

    for (const theme of ['nightfall', 'quiet-studio'] as const) {
      if (theme === 'quiet-studio') {
        await page.getByRole('button', { name: 'Quiet Studio' }).click();
      }
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const themeNavigation = page.getByRole('group', {
        name: pageSpec.locale === 'en' ? 'Choose a visual theme' : 'Wybierz motyw wizualny',
      });
      await expect(themeNavigation).toBeVisible();
      await expect(
        themeNavigation.getByRole('button', {
          name: theme === 'nightfall' ? 'Nightfall' : 'Quiet Studio',
        }),
      ).toHaveAttribute('aria-pressed', 'true');
      expect(await page.locator('meta[name="theme-color"]').getAttribute('content')).toBe(
        theme === 'nightfall' ? '#070D20' : '#F5F3EF',
      );
      expect(
        await page.locator('html').evaluate((element) => getComputedStyle(element).colorScheme),
      ).toBe(theme === 'nightfall' ? 'dark' : 'light');
      await expect(page.locator('html')).toHaveAttribute('lang', pageSpec.locale);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('.project-card')).toHaveCount(5);
      const cta = page.getByRole('link', { name: pageSpec.projectsCta });
      const ctaTextLines = await cta.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getClientRects().length;
      });
      expect(ctaTextLines, `${pageSpec.locale}/${theme} CTA text lines`).toBe(1);
      const themeButtonWidths = await page
        .locator('.theme-switcher button')
        .evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().width));
      expect(Math.abs(themeButtonWidths[0] - themeButtonWidths[1])).toBeLessThanOrEqual(1);
      const controlDimensions = await page
        .locator('.theme-switcher button, .language-nav a')
        .evaluateAll((controls) =>
          controls.map((control) => {
            const bounds = control.getBoundingClientRect();
            return { width: bounds.width, height: bounds.height };
          }),
        );
      expect(
        Math.max(...controlDimensions.map(({ width }) => width)) -
          Math.min(...controlDimensions.map(({ width }) => width)),
      ).toBeLessThanOrEqual(1);
      expect(
        Math.max(...controlDimensions.map(({ height }) => height)) -
          Math.min(...controlDimensions.map(({ height }) => height)),
      ).toBeLessThanOrEqual(
        1,
        `${theme}/${pageSpec.locale} header control heights: ${JSON.stringify(controlDimensions)}`,
      );
      expect(
        await page
          .locator('.project-card-illustration')
          .first()
          .evaluate((artwork) => getComputedStyle(artwork).backgroundSize),
      ).toBe('contain');
      expect(
        await page.locator('a[href^="https://"]').evaluateAll((links) =>
          links.every((link) => {
            const anchor = link as HTMLAnchorElement;
            return (
              anchor.target === '_blank' &&
              anchor.relList.contains('noopener') &&
              anchor.relList.contains('noreferrer')
            );
          }),
        ),
      ).toBe(true);

      for (const { width, height } of responsiveSizes) {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => window.scrollTo(0, 0));
        await expect(page.locator('.intro-copy')).toBeVisible();
        await expect(page.getByRole('link', { name: pageSpec.projectsCta })).toBeVisible();
        await expect(page.locator('#projects')).toBeVisible();
        await expect(page.locator('#about')).toBeVisible();
        await expect(page.locator('#technologies')).toBeVisible();
        await expect(page.locator('#after-hours')).toBeVisible();
        await expect(page.locator('#social')).toBeVisible();
        await expect(page.locator('.project-card')).toHaveCount(5);
        await expect(page.locator('.project-card h3')).toHaveText([
          'Fraud Detection Platform',
          'StockRescue AI',
          'ToolyCity',
          'Chess Project',
          'Library',
        ]);
        await expect(page.locator('footer')).toHaveCount(0);

        const layout = await page.evaluate(() => {
          const root = document.documentElement;
          const grid = document.querySelector('.project-grid')!;
          const header = document.querySelector('.site-header')!.getBoundingClientRect();
          const heroCopy = document.querySelector('.hero-copy')!.getBoundingClientRect();
          const cards = [...document.querySelectorAll<HTMLElement>('.project-card')];
          return {
            viewportWidth: root.clientWidth,
            documentWidth: root.scrollWidth,
            headerControlsFit: [
              ...document.querySelectorAll<HTMLElement>(
                '.header-controls button, .header-controls a',
              ),
            ].every((control) => {
              const bounds = control.getBoundingClientRect();
              return (
                bounds.left >= 0 &&
                bounds.right <= window.innerWidth &&
                control.scrollWidth <= control.clientWidth + 1
              );
            }),
            columns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
            headerOverlapsHero:
              header.right > heroCopy.left &&
              header.left < heroCopy.right &&
              header.bottom > heroCopy.top &&
              header.top < heroCopy.bottom,
            cardsFit: cards.every(
              (card) =>
                card.scrollWidth <= card.clientWidth + 1 &&
                card.scrollHeight <= card.clientHeight + 1,
            ),
            stacksFit: cards.every((card) => {
              const stack = card.querySelector<HTMLElement>('.project-stack')!;
              return stack.scrollWidth <= stack.clientWidth + 1;
            }),
          };
        });
        expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
        expect(layout.headerControlsFit, `${theme} controls at ${width}px`).toBe(true);
        expect(layout.headerOverlapsHero, `${theme} at ${width}px`).toBe(false);
        expect(layout.cardsFit).toBe(true);
        expect(layout.stacksFit).toBe(true);
        expect(layout.columns).toBe(width <= 640 ? 1 : width <= 920 ? 2 : 3);
        expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeGreaterThan(
          height,
        );
        await expect(page.getByRole('navigation').getByRole('link')).toHaveCount(2);

        if (width === 320 || width === 820) {
          const ctaBounds = await page
            .getByRole('link', { name: pageSpec.projectsCta })
            .evaluate((link) => link.getBoundingClientRect().toJSON());
          expect(ctaBounds.left).toBeGreaterThanOrEqual(0);
          expect(ctaBounds.right).toBeLessThanOrEqual(width);

          const projectCardLocators = page.locator('.project-card');
          for (let cardIndex = 0; cardIndex < (await projectCardLocators.count()); cardIndex += 1) {
            const illustration = projectCardLocators
              .nth(cardIndex)
              .locator('.project-card-illustration');
            await illustration.scrollIntoViewIfNeeded();
            await expect(illustration).toHaveAttribute('data-art-ready', 'true');
          }
          await page.evaluate(() => window.scrollTo(0, 0));
        }

        if (width === 1440 && height === 900) {
          await page.locator('#projects').scrollIntoViewIfNeeded();
          await expect(page.locator('#project-card-toolycity')).toBeInViewport();
        }
      }
    }
  });

  test(`${pageSpec.locale} reaches each project repository in keyboard order in both themes`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(pageSpec.path);
    const repositoryLinks = page.locator('.project-card-actions a');
    for (const theme of ['nightfall', 'quiet-studio'] as const) {
      if (theme === 'quiet-studio') {
        await page.getByRole('button', { name: 'Quiet Studio' }).click();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      }

      await expect(repositoryLinks).toHaveCount(projectRepositoryUrls.length);
      expect(
        await repositoryLinks.evaluateAll((links) =>
          links.map((link) => (link as HTMLAnchorElement).href),
        ),
      ).toEqual([...projectRepositoryUrls]);

      await repositoryLinks.first().focus();
      await expect(repositoryLinks.nth(0)).toBeFocused();
      for (let index = 1; index < projectRepositoryUrls.length; index += 1) {
        await page.keyboard.press('Tab');
        await expect(repositoryLinks.nth(index)).toBeFocused();
      }
      await expect(repositoryLinks.nth(projectRepositoryUrls.length - 1)).toBeInViewport();
    }
  });

  test(`${pageSpec.locale} reaches Library by independent mouse-wheel scrolling`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(pageSpec.path);
    const repositoryLinks = page.locator('.project-card-actions a');
    await expect(repositoryLinks).toHaveCount(projectRepositoryUrls.length);
    const libraryLink = repositoryLinks.nth(projectRepositoryUrls.length - 1);
    await expect(libraryLink).not.toBeInViewport();

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.mouse.move(10, 10);
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const libraryVisible = await libraryLink.evaluate((link) => {
        const bounds = link.getBoundingClientRect();
        return bounds.bottom > 0 && bounds.top < window.innerHeight;
      });
      if (libraryVisible) break;
      await page.mouse.wheel(0, 900);
      await page.waitForTimeout(80);
    }
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    await expect(libraryLink).toBeInViewport();
    for (const technology of ['AWS', 'JavaScript', 'Scala']) {
      await expect(
        page.locator('#technologies').getByText(technology, { exact: true }),
      ).toBeVisible();
    }
    await expect(page.locator('#technologies').getByText('FastAPI', { exact: true })).toHaveCount(
      0,
    );
  });
}

test('mobile touch scrolling reaches every project in both themes', async ({ browser }) => {
  for (const theme of ['nightfall', 'quiet-studio'] as const) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    let scrollSession: Awaited<ReturnType<typeof context.newCDPSession>> | undefined;
    try {
      const page = await context.newPage();
      await page.addInitScript(({ key, value }) => localStorage.setItem(key, value), {
        key: themeStorageKey,
        value: theme,
      });
      await page.goto('/en/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(page.locator('.project-card-actions a')).toHaveCount(
        projectRepositoryUrls.length,
      );
      scrollSession = await context.newCDPSession(page);

      const initialMetrics = await page.evaluate(() => ({
        viewport: { width: window.innerWidth, height: window.innerHeight },
        scrollY: window.scrollY,
        scrollHeight: document.documentElement.scrollHeight,
      }));
      const scrollableDistance = Math.max(
        0,
        initialMetrics.scrollHeight - initialMetrics.viewport.height - initialMetrics.scrollY,
      );
      const repositoryLinks = page.locator('.project-card-actions a');
      let gestureCount = 0;
      let gestureBudget: number | undefined;
      const deadline = Date.now() + 15_000;

      async function linkIsInViewport(index: number) {
        return repositoryLinks.nth(index).evaluate((link) => {
          const bounds = link.getBoundingClientRect();
          return bounds.bottom > 0 && bounds.top < window.innerHeight;
        });
      }

      async function diagnostics(index: number) {
        return repositoryLinks.nth(index).evaluate((link) => ({
          viewport: { width: window.innerWidth, height: window.innerHeight },
          scrollY: window.scrollY,
          scrollHeight: document.documentElement.scrollHeight,
          target: link.getBoundingClientRect().toJSON(),
        }));
      }

      async function dispatchTouchScroll() {
        const before = await page.evaluate(() => window.scrollY);
        await scrollSession!.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x: 195, y: 720, id: 1, radiusX: 1, radiusY: 1, force: 1 }],
        });
        for (const y of [700, 680, 660, 640, 620, 600, 580, 560, 540]) {
          await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
          await scrollSession!.send('Input.dispatchTouchEvent', {
            type: 'touchMove',
            touchPoints: [{ x: 195, y, id: 1, radiusX: 1, radiusY: 1, force: 1 }],
          });
        }
        await scrollSession!.send('Input.dispatchTouchEvent', {
          type: 'touchEnd',
          touchPoints: [],
        });
        try {
          await page.waitForFunction(
            async (previous) => {
              let lastScrollY = window.scrollY;
              let stableFrames = 0;
              const deadline = performance.now() + 1_200;
              while (stableFrames < 4 && performance.now() < deadline) {
                await new Promise((resolve) => requestAnimationFrame(resolve));
                const currentScrollY = window.scrollY;
                stableFrames = Math.abs(currentScrollY - lastScrollY) < 1 ? stableFrames + 1 : 0;
                lastScrollY = currentScrollY;
              }
              return window.scrollY > previous && stableFrames >= 4;
            },
            before,
            { timeout: 1_500 },
          );
        } catch {
          throw new Error(
            `${theme}: touch scroll did not settle after ${gestureCount} gestures; ${JSON.stringify(await diagnostics(0))}`,
          );
        }
        const after = await page.evaluate(() => window.scrollY);
        const progress = after - before;
        if (progress <= 0) {
          throw new Error(
            `${theme}: touch scroll made no progress after ${gestureCount} gestures; ${JSON.stringify(await diagnostics(0))}`,
          );
        }
        if (progress > initialMetrics.viewport.height * 0.55) {
          throw new Error(
            `${theme}: touch gesture overscrolled by ${progress}px; ${JSON.stringify(await diagnostics(0))}`,
          );
        }
        gestureCount += 1;
        if (gestureBudget === undefined) {
          gestureBudget = Math.min(60, Math.max(4, Math.ceil(scrollableDistance / progress) + 2));
        }
      }

      for (let index = 0; index < projectRepositoryUrls.length; index += 1) {
        while (!(await linkIsInViewport(index))) {
          const metrics = await page.evaluate(() => ({
            scrollY: window.scrollY,
            scrollHeight: document.documentElement.scrollHeight,
            viewportHeight: window.innerHeight,
          }));
          if (
            Date.now() >= deadline ||
            (gestureBudget !== undefined && gestureCount >= gestureBudget) ||
            metrics.scrollY >= metrics.scrollHeight - metrics.viewportHeight - 1
          ) {
            throw new Error(
              `${theme}: repository link ${index + 1}/${projectRepositoryUrls.length} was not reached; gestures=${gestureCount}/${gestureBudget ?? 'estimating'}, ${JSON.stringify(await diagnostics(index))}`,
            );
          }
          await dispatchTouchScroll();
        }
        const visibleAfterSettling = await linkIsInViewport(index);
        if (!visibleAfterSettling) {
          throw new Error(
            `${theme}: repository link ${index + 1}/${projectRepositoryUrls.length} left the viewport before assertion; gestures=${gestureCount}, ${JSON.stringify(await diagnostics(index))}`,
          );
        }
        await expect(repositoryLinks.nth(index)).toBeInViewport({ timeout: 1_000 });
      }

      expect(gestureCount).toBeGreaterThan(0);
    } finally {
      if (scrollSession) await scrollSession.detach();
      await context.close();
    }
  }
});

test('project cards remain readable at 200% zoom-equivalent width', async ({ browser }) => {
  for (const theme of ['nightfall', 'quiet-studio'] as const) {
    const context = await browser.newContext({
      viewport: { width: 640, height: 450 },
    });
    try {
      const page = await context.newPage();
      await page.addInitScript(({ key, value }) => localStorage.setItem(key, value), {
        key: themeStorageKey,
        value: theme,
      });
      await page.goto('/en/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(page.locator('.project-card')).toHaveCount(5);
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
        columns: getComputedStyle(
          document.querySelector('.project-grid')!,
        ).gridTemplateColumns.split(' ').length,
      }));
      expect(dimensions.viewport).toBe(640);
      expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
      expect(dimensions.columns).toBe(1);
      await expect(page.locator('#project-card-toolycity')).toBeAttached();
      await expect(page.locator('#project-card-library')).toBeAttached();
    } finally {
      await context.close();
    }
  }
});

test('200% text resizing preserves project content and focus reach in both themes/locales', async ({
  browser,
}) => {
  for (const pageSpec of locales) {
    for (const theme of ['nightfall', 'quiet-studio'] as const) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      try {
        const page = await context.newPage();
        await page.addInitScript(({ key, value }) => localStorage.setItem(key, value), {
          key: themeStorageKey,
          value: theme,
        });
        await page.goto(pageSpec.path);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await page.evaluate(() =>
          document.documentElement.style.setProperty('font-size', '200%', 'important'),
        );

        const layout = await page.evaluate(() => ({
          viewport: document.documentElement.clientWidth,
          content: document.documentElement.scrollWidth,
          cards: [...document.querySelectorAll('.project-card')].map((card) => {
            const bounds = card.getBoundingClientRect();
            return { left: bounds.left, right: bounds.right, width: bounds.width };
          }),
          headerControls: [
            ...document.querySelectorAll('.site-header a, .theme-switcher button'),
          ].map((control) => {
            const bounds = control.getBoundingClientRect();
            return { left: bounds.left, right: bounds.right };
          }),
          overflowingElements: [...document.querySelectorAll('body *')]
            .map((element) => {
              const bounds = element.getBoundingClientRect();
              return {
                tag: element.tagName,
                className: typeof element.className === 'string' ? element.className : '',
                text: element.textContent?.trim().slice(0, 60),
                left: Math.round(bounds.left),
                right: Math.round(bounds.right),
                scrollWidth: element.scrollWidth,
                clientWidth: element.clientWidth,
              };
            })
            .filter(
              (element) =>
                element.left < 0 ||
                element.right > document.documentElement.clientWidth ||
                element.scrollWidth > element.clientWidth + 1,
            )
            .slice(0, 12),
        }));
        expect(
          layout.content,
          `${pageSpec.locale}/${theme} ${JSON.stringify(layout.overflowingElements)}`,
        ).toBeLessThanOrEqual(layout.viewport);
        expect(layout.cards, `${pageSpec.locale}/${theme}`).toHaveLength(5);
        expect(layout.cards.every((card) => card.left >= 0 && card.right <= layout.viewport)).toBe(
          true,
        );
        expect(
          layout.headerControls.every(
            (control) => control.left >= 0 && control.right <= layout.viewport,
          ),
        ).toBe(true);

        const libraryLink = page.locator('a[href="https://github.com/MiloszPodsiadly/Library"]');
        await libraryLink.focus();
        await expect(libraryLink).toBeFocused();
        await expect(libraryLink).toBeInViewport();
      } finally {
        await context.close();
      }
    }
  }
});

test('locale links navigate directly between the two prerendered routes', async ({ page }) => {
  await page.goto('/en/');
  await page.getByRole('navigation').getByRole('link', { name: 'Polski' }).click();
  await expect(page).toHaveURL(/\/pl\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  await page.getByRole('navigation').getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/$/);
});

test('language switch remains usable by keyboard in the natural layout', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/');
  await page.getByRole('navigation').getByRole('link', { name: 'Polski' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/pl\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
});

test('language switch remains usable by touch in the natural layout', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await page.goto('/en/');
    await page.getByRole('navigation').getByRole('link', { name: 'Polski' }).tap();
    await expect(page).toHaveURL(/\/pl\/$/);
    await page.getByRole('navigation').getByRole('link', { name: 'English' }).tap();
    await expect(page).toHaveURL(/\/en\/$/);
  } finally {
    await context.close();
  }
});

test('hero CTA scrolls to the project showcase in both locales', async ({ page }) => {
  for (const pageSpec of locales) {
    await page.goto(pageSpec.path);
    const cta = page.getByRole('link', { name: pageSpec.projectsCta });
    await expect(cta).toHaveAttribute('href', '#projects');
    await cta.click();
    await expect(page).toHaveURL(new RegExp(`/${pageSpec.locale}/#projects$`));
    await expect(page.locator('#projects')).toBeInViewport();
  }
});

test('language switch keeps the current section anchor', async ({ page }) => {
  await page.goto('/en/#projects');
  await page.getByRole('navigation').getByRole('link', { name: 'Polski' }).click();
  await expect(page).toHaveURL(/\/pl\/#projects$/);
  await page.getByRole('navigation').getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/#projects$/);
});

test('keyboard navigation reaches the skip link first', async ({ page }) => {
  await page.goto('/en/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
});

test('reduced motion keeps navigation and page content available', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/');

  const motionStyles = await page.evaluate(() => ({
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    buttonTransitionDuration: getComputedStyle(document.querySelector('.button-primary')!)
      .transitionDuration,
  }));

  expect(motionStyles.reducedMotion).toBe(true);
  expect(motionStyles.scrollBehavior).toBe('auto');
  expect(Number.parseFloat(motionStyles.buttonTransitionDuration)).toBeLessThanOrEqual(0.00001);
  const themeSwitchTransition = await page
    .getByRole('button', { name: 'Quiet Studio' })
    .evaluate((button) => getComputedStyle(button).transitionDuration);
  expect(Number.parseFloat(themeSwitchTransition)).toBeLessThanOrEqual(0.00001);
  await expect(page.locator('h1')).toContainText('Junior Software Developer');
  await expect(page.getByRole('link', { name: 'View projects' })).toBeVisible();
  await expect(page.getByRole('navigation').getByRole('link')).toHaveCount(2);
  const cta = page.getByRole('link', { name: 'View projects' });
  await expect(cta).toHaveAttribute('href', '#projects');
  await cta.focus();
  await expect(cta).toBeFocused();
});

test('keyboard focus and hover states remain perceivable', async ({ page }) => {
  await page.goto('/en/');
  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skipLink).toBeFocused();
  const focusOutline = await skipLink.evaluate((link) => ({
    style: getComputedStyle(link).outlineStyle,
    width: getComputedStyle(link).outlineWidth,
    color: getComputedStyle(link).outlineColor,
  }));
  expect(focusOutline).toEqual({
    style: 'solid',
    width: '3px',
    color: 'rgb(112, 183, 255)',
  });

  const projectsCta = page.getByRole('link', { name: 'View projects' });
  await projectsCta.hover();
  await expect
    .poll(() => projectsCta.evaluate((link) => getComputedStyle(link).filter))
    .toBe('brightness(1.08)');

  const profileLink = page.locator('#social .social-links a').first();
  await profileLink.hover();
  await expect
    .poll(() => profileLink.evaluate((link) => getComputedStyle(link).borderTopColor))
    .toBe('rgb(167, 231, 255)');
});

test('theme controls have clear focus, hover and active feedback in both themes', async ({
  page,
}) => {
  await page.goto('/en/');
  await page.waitForTimeout(250);
  expect(await page.evaluate(() => document.getAnimations({ subtree: true }).length)).toBe(0);

  const switcher = page.getByRole('group', { name: 'Choose a visual theme' });
  const nightfallButton = switcher.getByRole('button', { name: 'Nightfall' });
  const quietStudioButton = switcher.getByRole('button', { name: 'Quiet Studio' });
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(quietStudioButton).toBeFocused();
  const nightfallFocus = await quietStudioButton.evaluate((button) => ({
    outlineStyle: getComputedStyle(button).outlineStyle,
    outlineWidth: getComputedStyle(button).outlineWidth,
  }));
  expect(nightfallFocus).toEqual({ outlineStyle: 'solid', outlineWidth: '3px' });

  const nightfallBeforeHover = await quietStudioButton.evaluate(
    (button) => getComputedStyle(button).backgroundColor,
  );
  await quietStudioButton.hover();
  await expect
    .poll(() => quietStudioButton.evaluate((button) => getComputedStyle(button).backgroundColor))
    .not.toBe(nightfallBeforeHover);
  const nightfallHover = await quietStudioButton.evaluate((button) => ({
    background: getComputedStyle(button).backgroundColor,
    durations: getComputedStyle(button)
      .transitionDuration.split(',')
      .map((duration) => Number.parseFloat(duration)),
  }));
  expect(nightfallHover.background).not.toBe(nightfallBeforeHover);
  expect(nightfallHover.durations.every((duration) => duration >= 0.12 && duration <= 0.22)).toBe(
    true,
  );
  const quietBounds = await quietStudioButton.boundingBox();
  expect(quietBounds).not.toBeNull();
  await page.mouse.move(
    quietBounds!.x + quietBounds!.width / 2,
    quietBounds!.y + quietBounds!.height / 2,
  );
  await page.mouse.down();
  expect(await quietStudioButton.evaluate((button) => button.matches(':active'))).toBe(true);
  expect(await quietStudioButton.evaluate((button) => getComputedStyle(button).transform)).not.toBe(
    'none',
  );
  await page.mouse.up();
  await quietStudioButton.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'quiet-studio');
  await expect(quietStudioButton).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Shift+Tab');
  await expect(nightfallButton).toBeFocused();
  const quietFocus = await nightfallButton.evaluate((button) => ({
    outlineStyle: getComputedStyle(button).outlineStyle,
    outlineWidth: getComputedStyle(button).outlineWidth,
  }));
  expect(quietFocus).toEqual({ outlineStyle: 'solid', outlineWidth: '3px' });
  await page.keyboard.press('Tab');
  await expect(quietStudioButton).toBeFocused();

  const quietBeforeHover = await nightfallButton.evaluate(
    (button) => getComputedStyle(button).backgroundColor,
  );
  await nightfallButton.hover();
  await expect
    .poll(() => nightfallButton.evaluate((button) => getComputedStyle(button).backgroundColor))
    .not.toBe(quietBeforeHover);
  const quietHover = await nightfallButton.evaluate((button) => ({
    background: getComputedStyle(button).backgroundColor,
    durations: getComputedStyle(button)
      .transitionDuration.split(',')
      .map((duration) => Number.parseFloat(duration)),
  }));
  expect(quietHover.background).not.toBe(quietBeforeHover);
  expect(quietHover.durations.every((duration) => duration >= 0.12 && duration <= 0.22)).toBe(true);
  await nightfallButton.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'nightfall');
  await expect(nightfallButton).toHaveAttribute('aria-pressed', 'true');
});

test('both localized documents remain useful with JavaScript disabled', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    for (const pageSpec of locales) {
      const page = await context.newPage();
      await page.goto(pageSpec.path);
      await expectStaticPortfolio(page, pageSpec);
      await expect(page.locator('img[src*="/assets/portraits/"]')).toHaveCount(0);
      await expect(page.locator('#about')).toBeVisible();
      await expect(page.locator('#technologies')).toBeVisible();
      await expect(page.locator('#after-hours')).toBeVisible();
      await expect(
        page.locator('.project-card a[target="_blank"][rel="noopener noreferrer"]'),
      ).toHaveCount(5);
      await expect(page.getByRole('link', { name: pageSpec.projectsCta })).toHaveAttribute(
        'href',
        '#projects',
      );
      const repositoryLinks = page.locator('.project-card-actions a');
      await expect(repositoryLinks).toHaveCount(projectRepositoryUrls.length);
      expect(
        await repositoryLinks.evaluateAll((links) =>
          links.map((link) => (link as HTMLAnchorElement).href),
        ),
      ).toEqual([...projectRepositoryUrls]);
      await repositoryLinks.first().focus();
      await expect(repositoryLinks.nth(0)).toBeFocused();
      for (let index = 1; index < projectRepositoryUrls.length; index += 1) {
        await page.keyboard.press('Tab');
        await expect(repositoryLinks.nth(index)).toBeFocused();
      }
      await expect(repositoryLinks.nth(projectRepositoryUrls.length - 1)).toBeInViewport();
      await page.close();
    }
  } finally {
    await context.close();
  }
});

test('theme selection is keyboard accessible, persists, and does not navigate', async ({
  page,
}) => {
  let mainFrameNavigations = 0;
  page.on('framenavigated', (frame) => {
    if (frame === page.mainFrame()) mainFrameNavigations += 1;
  });

  await page.goto('/en/#projects');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'nightfall');
  const switcher = page.getByRole('group', { name: 'Choose a visual theme' });
  const quietStudio = switcher.getByRole('button', { name: 'Quiet Studio' });
  await quietStudio.focus();
  await page.keyboard.press('Enter');

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'quiet-studio');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(quietStudio).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('.project-card')).toHaveCount(5);
  expect(await page.evaluate(() => document.activeElement?.textContent?.trim())).toBe(
    'Quiet Studio',
  );
  await expect(switcher.getByRole('button', { name: 'Nightfall' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await expect(page).toHaveURL(/\/en\/#projects$/);
  expect(await page.evaluate((key) => localStorage.getItem(key), themeStorageKey)).toBe(
    'quiet-studio',
  );
  expect(mainFrameNavigations).toBe(1);
});

test('theme changes preserve the current scroll position', async ({ page }) => {
  await page.goto('/en/');
  await page.evaluate(() => window.scrollTo({ top: 420, behavior: 'instant' }));
  const scrollBeforeSwitch = await page.evaluate(() => window.scrollY);
  expect(scrollBeforeSwitch).toBeGreaterThan(100);

  await page.evaluate(() => {
    document.querySelectorAll<HTMLButtonElement>('.theme-switcher button')[1].click();
  });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'quiet-studio');
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollBeforeSwitch);

  await page.evaluate(() => {
    document.querySelectorAll<HTMLButtonElement>('.theme-switcher button')[0].click();
  });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'nightfall');
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollBeforeSwitch);
});

test('restores Quiet Studio before first paint without requesting Nightfall artwork', async ({
  page,
}) => {
  const imageRequests: string[] = [];
  const runtimeErrors: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.pathname.startsWith('/assets/') && /\.(?:webp|png|svg)$/i.test(url.pathname)) {
      imageRequests.push(url.pathname);
    }
  });
  page.on('pageerror', (error) => runtimeErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' || /hydration|did not match/i.test(message.text())) {
      runtimeErrors.push(message.text());
    }
  });
  await page.addInitScript((key) => {
    localStorage.setItem(key, 'quiet-studio');
    const target = window as Window & { __themeAtFirstPaint?: ThemeAtFirstPaint };
    const observer = new PerformanceObserver((list) => {
      const painted = list
        .getEntries()
        .some((entry) => entry.name === 'first-contentful-paint' || entry.name === 'first-paint');
      if (!painted) return;
      target.__themeAtFirstPaint = {
        theme: document.documentElement.dataset.theme ?? null,
        color: document.querySelector('meta[name="theme-color"]')?.getAttribute('content') ?? null,
      };
      observer.disconnect();
    });
    observer.observe({ type: 'paint', buffered: true });
  }, themeStorageKey);

  await page.goto('/en/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'quiet-studio');
  await expect(page.getByRole('group', { name: 'Choose a visual theme' })).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as Window & { __themeAtFirstPaint?: ThemeAtFirstPaint }).__themeAtFirstPaint ??
          null,
      ),
    )
    .toEqual({ theme: 'quiet-studio', color: '#F5F3EF' });

  const nightfallOnlyImages = imageRequests.filter(
    (path) =>
      path.startsWith('/assets/scene/') ||
      path.startsWith('/assets/profile/') ||
      path.startsWith('/assets/interests/') ||
      (path.startsWith('/assets/projects/') && path.endsWith('.webp')) ||
      path.endsWith('/github-mark-white.svg'),
  );
  expect(nightfallOnlyImages).toEqual([]);
  expect(runtimeErrors).toEqual([]);
});

test('restores the selected theme in both locale directions while preserving the hash', async ({
  page,
}) => {
  await page.addInitScript((key) => localStorage.setItem(key, 'quiet-studio'), themeStorageKey);
  await page.goto('/en/#projects');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'quiet-studio');

  await page
    .getByRole('navigation', { name: 'Choose a language' })
    .getByRole('link', { name: 'Polski' })
    .click();
  await expect(page).toHaveURL(/\/pl\/#projects$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'quiet-studio');
  await expect(page.getByRole('group', { name: 'Wybierz motyw wizualny' })).toBeVisible();

  await page
    .getByRole('navigation', { name: 'Wybierz j\u0119zyk' })
    .getByRole('link', { name: 'English' })
    .click();
  await expect(page).toHaveURL(/\/en\/#projects$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'quiet-studio');
});

test('falls back on malformed storage and keeps switching available when storage is denied', async ({
  browser,
}) => {
  const baseURL = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4174';
  const malformedContext = await browser.newContext({ baseURL });
  const malformedPage = await malformedContext.newPage();
  await malformedPage.addInitScript((key) => localStorage.setItem(key, 'system'), themeStorageKey);
  await malformedPage.goto('/en/');
  await expect(malformedPage.locator('html')).toHaveAttribute('data-theme', 'nightfall');
  expect(
    await malformedPage.evaluate((key) => localStorage.getItem(key), themeStorageKey),
  ).toBeNull();
  await expect(malformedPage.locator('meta[name="theme-color"]')).toHaveAttribute(
    'content',
    '#070D20',
  );
  await malformedContext.close();

  const deniedContext = await browser.newContext({ baseURL });
  const deniedPage = await deniedContext.newPage();
  const runtimeErrors: string[] = [];
  deniedPage.on('pageerror', (error) => runtimeErrors.push(error.message));
  await deniedPage.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('Storage is disabled.', 'SecurityError');
      },
    });
  });
  await deniedPage.goto('/en/');
  await expect(deniedPage.locator('html')).toHaveAttribute('data-theme', 'nightfall');
  await deniedPage.getByRole('button', { name: 'Quiet Studio' }).click();
  await expect(deniedPage.locator('html')).toHaveAttribute('data-theme', 'quiet-studio');
  expect(runtimeErrors).toEqual([]);
  await deniedContext.close();
});

test('supports touch sized theme controls in Nightfall and Quiet Studio', async ({ browser }) => {
  const context = await browser.newContext({
    baseURL: process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4174',
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto('/en/');
  await expect(page.getByRole('group', { name: 'Choose a visual theme' })).toBeVisible();
  const nightfallHeader = await page.locator('.site-header').boundingBox();
  const nightfallHero = await page.locator('.hero-section').boundingBox();
  expect(nightfallHeader).not.toBeNull();
  expect(nightfallHero).not.toBeNull();
  expect(nightfallHeader!.x).toBeGreaterThanOrEqual(0);
  expect(nightfallHeader!.x + nightfallHeader!.width).toBeLessThanOrEqual(390);
  expect(nightfallHeader!.y + nightfallHeader!.height).toBeLessThanOrEqual(nightfallHero!.y);

  const themeButtons = page.locator('.theme-switcher button');
  const languageLinks = page.locator('.language-nav a');
  await expect(themeButtons).toHaveCount(2);
  await expect(languageLinks).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Nightfall' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('button', { name: 'Quiet Studio' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );

  async function expectHeaderTargetsFit() {
    const controls = await page
      .locator('.theme-switcher button, .language-nav a')
      .evaluateAll((elements) =>
        elements.map((element) => {
          const bounds = element.getBoundingClientRect();
          return {
            name: element.textContent?.trim(),
            x: bounds.x,
            y: bounds.y,
            width: bounds.width,
            height: bounds.height,
            right: bounds.right,
            bottom: bounds.bottom,
          };
        }),
      );

    for (const control of controls) {
      expect(control.width, `${control.name} target width`).toBeGreaterThanOrEqual(24);
      expect(control.height, `${control.name} target height`).toBeGreaterThanOrEqual(24);
      expect(control.height, `${control.name} intended compact height`).toBeGreaterThanOrEqual(
        24.5,
      );
      expect(control.height, `${control.name} intended compact height`).toBeLessThanOrEqual(25.5);
      expect(control.x, `${control.name} left edge`).toBeGreaterThanOrEqual(0);
      expect(control.y, `${control.name} top edge`).toBeGreaterThanOrEqual(0);
      expect(control.right, `${control.name} right edge`).toBeLessThanOrEqual(390);
      expect(control.bottom, `${control.name} bottom edge`).toBeLessThanOrEqual(844);
    }

    for (let first = 0; first < controls.length; first += 1) {
      for (let second = first + 1; second < controls.length; second += 1) {
        const a = controls[first];
        const b = controls[second];
        const overlaps = a.x < b.right && a.right > b.x && a.y < b.bottom && a.bottom > b.y;
        expect(overlaps, `${a.name} overlaps ${b.name}`).toBe(false);
      }
    }
  }

  await expectHeaderTargetsFit();
  await page.getByRole('button', { name: 'Quiet Studio' }).tap();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'quiet-studio');
  await expect(page.getByRole('button', { name: 'Quiet Studio' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('button', { name: 'Nightfall' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  const quietHeader = await page.locator('.site-header').boundingBox();
  const quietHero = await page.locator('.hero-section').boundingBox();
  expect(quietHeader).not.toBeNull();
  expect(quietHero).not.toBeNull();
  expect(quietHeader!.x).toBeGreaterThanOrEqual(0);
  expect(quietHeader!.x + quietHeader!.width).toBeLessThanOrEqual(390);
  expect(quietHeader!.y + quietHeader!.height).toBeLessThanOrEqual(quietHero!.y);
  await expectHeaderTargetsFit();
  await page.getByRole('button', { name: 'Nightfall' }).tap();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'nightfall');
  await expect(page.getByRole('button', { name: 'Nightfall' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('button', { name: 'Quiet Studio' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'nightfall');
  await context.close();
});

test('keeps static Nightfall content and useful links when JavaScript is disabled', async ({
  browser,
}) => {
  const context = await browser.newContext({
    baseURL: process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4174',
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto('/en/');
  await expectStaticPortfolio(page, locales[0]);
  await context.close();
});

test('404 page uses the shared theme stylesheet and keeps locale links usable', async ({
  page,
}) => {
  const stylesheetResponses: number[] = [];
  page.on('response', (response) => {
    if (response.url().includes('/assets/entry-client-') && response.url().endsWith('.css')) {
      stylesheetResponses.push(response.status());
    }
  });

  await page.goto('/404.html');
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  await expect(page.locator('link[rel="stylesheet"][href^="/assets/"]')).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'English portfolio' })).toHaveAttribute(
    'href',
    '/en/',
  );
  await expect(page.getByRole('link', { name: 'Polskie portfolio' })).toHaveAttribute(
    'href',
    '/pl/',
  );

  const computedPalette = await page.evaluate(() => ({
    background: getComputedStyle(document.body).backgroundColor,
    text: getComputedStyle(document.body).color,
    link: getComputedStyle(document.querySelector('a')!).color,
  }));
  expect(computedPalette).toEqual({
    background: 'rgb(7, 13, 32)',
    text: 'rgb(244, 247, 255)',
    link: 'rgb(184, 164, 255)',
  });
  expect(stylesheetResponses).toEqual([200]);
});
