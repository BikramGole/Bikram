import { test, expect } from '@playwright/test';

const widths = [277, 320, 360, 375, 390, 402, 430, 768, 1024, 1280, 1440, 1920];

test.describe('Cosmic Drift responsive experience', () => {
  test('uses one permanent identity with no theme controls or theme persistence', async ({ page }) => {
    await page.goto('/?theme=mint');
    await expect(page).toHaveTitle(/Bikram Gole.*Aura Farmer/);
    await expect(page.locator('#header-theme-select, #theme-cycle-btn, [data-theme]')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /theme|dark mode|light mode/i })).toHaveCount(0);
    const state = await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme || document.body.dataset.theme || null,
      background: getComputedStyle(document.body).backgroundImage,
      storedThemeKeys: Object.keys(localStorage).filter(key => /theme|mode/i.test(key))
    }));
    expect(state.theme).toBeNull();
    expect(state.background).toContain('radial-gradient');
    expect(state.storedThemeKeys).toEqual([]);
  });

  test('keeps the mobile menu usable at 277px', async ({ page }) => {
    await page.setViewportSize({ width: 277, height: 844 });
    await page.goto('/');
    const menu = page.locator('.site-header .hamburger');
    const sectionMenu = page.locator('.site-header .primary-nav');
    await expect(menu).toBeVisible();
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(sectionMenu).toBeHidden();
    await expect(page.locator('.site-header .page-divider')).toBeHidden();
    await expect(page.locator('.site-header .page-link .nav-arrow')).toHaveText(['↗', '↗']);
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await expect(menu).toHaveAccessibleName('Close section menu');
    await expect(sectionMenu).toBeVisible();
    await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 277);
    await page.locator('.site-header a[data-section="project-spotlight"]').click();
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toHaveAccessibleName('Open section menu');
    await expect(page.locator('.site-header a[data-section="project-spotlight"]')).toHaveAttribute('aria-current', 'location');
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(sectionMenu).toBeVisible();
    await expect(page.locator('.site-header .page-divider')).toBeVisible();
  });

  test('shows the floating quick dock only on mobile and preserves page clearance', async ({ page }) => {
    await page.goto('/');
    const dock = page.getByRole('navigation', { name: 'Quick navigation' });
    await expect(page.locator('.site-header')).toBeVisible();
    for (const width of [360, 390, 402, 430, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      if (width < 768) {
        await expect(dock, `dock should stay hidden over the hero at ${width}px`).toBeHidden();
        await page.evaluate(() => {
          const hero = document.querySelector('#hero-zone').getBoundingClientRect();
          window.scrollTo({ top: window.scrollY + hero.bottom + 12, behavior: 'instant' });
        });
        await expect(dock, `dock should appear after the hero at ${width}px`).toBeVisible();
        const layout = await page.evaluate(() => {
          const dockNode = document.querySelector('.section-rail');
          const dockRect = dockNode.getBoundingClientRect();
          const links = [...dockNode.querySelectorAll('a')].map(link => {
            const rect = link.getBoundingClientRect();
            return { label: link.getAttribute('aria-label'), width: rect.width, height: rect.height };
          });
          return {
            viewport: innerWidth,
            document: document.documentElement.scrollWidth,
            dockLeft: dockRect.left,
            dockRight: dockRect.right,
            links,
            paddingBottom: parseFloat(getComputedStyle(document.body).paddingBottom)
          };
        });
        expect(layout.document, `page overflow at ${width}px`).toBe(width);
        expect(layout.dockLeft, `dock extends past the left edge at ${width}px`).toBeGreaterThanOrEqual(0);
        expect(layout.dockRight, `dock extends past the right edge at ${width}px`).toBeLessThanOrEqual(width);
        expect(layout.links.map(link => link.label)).toEqual(['Home', 'About', 'Work and tools', 'Lab', 'Contact']);
        for (const link of layout.links) {
          expect(link.width, `${link.label} is too narrow at ${width}px`).toBeGreaterThanOrEqual(44);
          expect(link.height, `${link.label} is too short at ${width}px`).toBeGreaterThanOrEqual(44);
        }
        expect(layout.paddingBottom, `page needs space below the last content at ${width}px`).toBeGreaterThanOrEqual(92);
        await page.evaluate(() => {
          document.documentElement.style.scrollBehavior = 'auto';
          window.scrollTo(0, document.documentElement.scrollHeight);
        });
        await expect(dock, `dock should hide over the footer at ${width}px`).toBeHidden();
        await expect(page.locator('.footer-top')).toBeInViewport();
      } else {
        await expect(dock, `dock should be hidden at ${width}px`).toBeHidden();
      }
    }
  });

  test('keeps dock destinations and active states in sync with the primary navigation', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto('/');
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
    const dock = page.locator('.section-rail');
    const home = dock.locator('a[aria-label="Home"]');
    const about = dock.locator('a[aria-label="About"]');
    const work = dock.locator('a[aria-label="Work and tools"]');
    const lab = dock.locator('a[aria-label="Lab"]');
    const contact = dock.locator('a[aria-label="Contact"]');

    await expect(home).toHaveClass(/active/);
    await expect(dock).toBeHidden();
    await page.evaluate(() => {
      const hero = document.querySelector('#hero-zone').getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + hero.bottom + 12, behavior: 'instant' });
    });
    await expect(dock).toBeVisible();
    await work.click();
    await expect(page).toHaveURL(/#project-spotlight$/);
    await expect(work).toHaveAttribute('aria-current', 'location');
    await expect(page.locator('.site-header [data-section="project-spotlight"]')).toHaveClass(/active/);
    await page.evaluate(() => {
      const hero = document.querySelector('#hero-zone').getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + Math.max(0, hero.bottom + 12), behavior: 'instant' });
    });
    await expect(dock).toBeVisible();

    await lab.click();
    await expect(page).toHaveURL(/\/lab\.html#personal-lab$/);
    await expect(lab).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('#personal-lab')).toBeInViewport();
    await home.click();
    await expect(page).toHaveURL(/\/index\.html#hero-zone$/);
    await expect(dock).toBeHidden();
    await page.evaluate(() => {
      const hero = document.querySelector('#hero-zone').getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + Math.max(0, hero.bottom + 12), behavior: 'instant' });
    });
    await expect(dock).toBeVisible();

    await about.click();
    await expect(page).toHaveURL(/\/about\.html$/);
    await expect(page.locator('.section-rail a[aria-label="About"]')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('.site-header [data-nav="about"]')).toHaveClass(/active/);

    await page.locator('.section-rail a[aria-label="Contact"]').click();
    await expect(page).toHaveURL(/\/contact\.html$/);
    await expect(page.locator('.section-rail a[aria-label="Contact"]')).toHaveAttribute('aria-current', 'page');
  });

  test('keeps every requested viewport free of page-level horizontal overflow', async ({ page }) => {
    await page.goto('/');
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => scrollTo(0, 0));
      const layout = await page.evaluate(() => {
        const columns = selector => getComputedStyle(document.querySelector(selector)).gridTemplateColumns.trim().split(/\s+/).length;
        return {
          viewport: innerWidth,
          document: document.documentElement.scrollWidth,
          body: document.body.scrollWidth,
          heroColumns: columns('.hero-grid'),
          projectColumns: columns('.featured-project-grid'),
          aboutColumns: columns('#about-orbit'),
          constellationColumns: columns('.constellation-layout'),
          mainWidth: Math.round(document.querySelector('main').getBoundingClientRect().width),
          graphWidth: Math.round(document.querySelector('#contribution-section').getBoundingClientRect().width)
        };
      });
      expect(layout.document, `home document overflow at ${width}px`).toBe(width);
      expect(layout.body, `home body overflow at ${width}px`).toBe(width);
      expect(layout.graphWidth, `contribution section should use the main width at ${width}px`).toBe(layout.mainWidth);
      if (width <= 430) {
        expect(layout.heroColumns, `hero should stack at ${width}px`).toBe(1);
        expect(layout.projectColumns, `projects should stack at ${width}px`).toBe(1);
        expect(layout.aboutColumns, `about should stack at ${width}px`).toBe(1);
        expect(layout.constellationColumns, `constellation should stack at ${width}px`).toBe(1);
      }
    }
    await page.goto('/lab.html');
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => scrollTo(0, 0));
      const layout = await page.evaluate(() => {
        const cards = document.querySelector('.cards-grid');
        return {
          viewport: innerWidth,
          document: document.documentElement.scrollWidth,
          body: document.body.scrollWidth,
          mainWidth: Math.round(document.querySelector('main').getBoundingClientRect().width),
          terminalWidth: Math.round(document.querySelector('#neo-terminal').getBoundingClientRect().width),
          quizWidth: Math.round(document.querySelector('#persona-quiz').getBoundingClientRect().width),
          mediaCard: Math.round(document.querySelector('.card').getBoundingClientRect().width),
          mediaScroller: cards.scrollWidth > cards.clientWidth
        };
      });
      expect(layout.document, `lab document overflow at ${width}px`).toBe(width);
      expect(layout.body, `lab body overflow at ${width}px`).toBe(width);
      expect(layout.terminalWidth, `terminal should use the main width at ${width}px`).toBe(layout.mainWidth);
      expect(layout.quizWidth, `quiz should use the main width at ${width}px`).toBe(layout.mainWidth);
      if (width <= 430) {
        expect(layout.mediaCard, `media artwork should stay substantial at ${width}px`).toBeGreaterThanOrEqual(200);
        expect(layout.mediaScroller, `media collection should use an inner scroller at ${width}px`).toBe(true);
      }
    }
  });

  test('loads and controls all nineteen Multiverse portraits', async ({ page }) => {
    await page.goto('/');
    const picker = page.locator('#multiverse-selector');
    const thumbnails = picker.locator('.multiverse-thumb');
    await expect(thumbnails).toHaveCount(19);
    await expect(page.locator('.multiverse-stage-top, #multiverse-current, .multiverse-mark')).toHaveCount(0);
    await expect(page.locator('#multiverse-name')).toHaveText('Bikram Gole');
    const names = [
      'Bikram Gole', 'Albert Einstein', 'Elon Musk', 'Goku', 'Neo', 'Napoleon', 'Isaac Newton', 'Steve Jobs',
      'Alexander the Great', 'Batman', 'Buddha', 'The $67 Bill', 'Iron Man', 'Itachi Uchiha', 'Kakashi Hatake',
      'Minecraft', 'Sun Wukong', 'Light Yagami', 'Satoru Gojo'
    ];

    for (let index = 0; index < names.length; index += 1) {
      const thumbnail = thumbnails.nth(index);
      await thumbnail.scrollIntoViewIfNeeded();
      await thumbnail.click();
      await expect.poll(() => thumbnail.locator('img').evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
      expect(await thumbnail.locator('img').getAttribute('src')).toMatch(/^assets\/portraits\/.+\.webp$/);
      await expect(page.locator('#multiverse-name')).toHaveText(names[index]);
      await expect(thumbnail).toHaveAttribute('aria-pressed', 'true');
    }
    await page.locator('#multiverse-previous').click();
    await expect(page.locator('#multiverse-name')).toHaveText('Light Yagami');
    await page.locator('#multiverse').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#multiverse-name')).toHaveText('Satoru Gojo');

    await expect.poll(() => page.evaluate(() => {
      const selector = document.querySelector('#multiverse-selector');
      const active = selector.querySelector('.multiverse-thumb.is-active');
      const strip = selector.getBoundingClientRect();
      const thumb = active.getBoundingClientRect();
      return thumb.left >= strip.left - 1 && thumb.right <= strip.right + 1;
    })).toBe(true);
    const desktopLayout = await page.evaluate(() => {
      const selector = document.querySelector('#multiverse-selector');
      return { clientWidth: selector.clientWidth, scrollWidth: selector.scrollWidth };
    });
    expect(desktopLayout.scrollWidth).toBeGreaterThan(desktopLayout.clientWidth);

    await page.setViewportSize({ width: 390, height: 844 });
    const mobileLayout = await page.evaluate(() => ({
      pageWidth: document.documentElement.scrollWidth,
      viewport: innerWidth,
      selectorWidth: document.querySelector('#multiverse-selector').clientWidth,
      selectorScrollWidth: document.querySelector('#multiverse-selector').scrollWidth,
      firstThumbHeight: document.querySelector('.multiverse-thumb').getBoundingClientRect().height
    }));
    expect(mobileLayout.pageWidth).toBe(mobileLayout.viewport);
    expect(mobileLayout.selectorScrollWidth).toBeGreaterThan(mobileLayout.selectorWidth);
    expect(mobileLayout.firstThumbHeight).toBeGreaterThanOrEqual(44);
  });

  test('autoplays every nine seconds, pauses while hovered, stops after selection, and respects reduced motion', async ({ page, context }) => {
    await page.clock.install();
    await page.goto('/');
    await page.clock.fastForward(9000);
    await expect(page.locator('#multiverse-name')).toHaveText('Albert Einstein');
    await page.clock.fastForward(9000);
    await expect(page.locator('#multiverse-name')).toHaveText('Elon Musk');

    await page.locator('#multiverse').hover();
    await page.clock.fastForward(9000);
    await expect(page.locator('#multiverse-name')).toHaveText('Elon Musk');
    await page.locator('[data-universe="3"]').click();
    await expect(page.locator('#multiverse-name')).toHaveText('Goku');
    await page.clock.fastForward(18000);
    await expect(page.locator('#multiverse-name')).toHaveText('Goku');

    const focusedPage = await context.newPage();
    await focusedPage.clock.install();
    await focusedPage.goto('/');
    await focusedPage.locator('#multiverse').focus();
    await focusedPage.clock.fastForward(18000);
    await expect(focusedPage.locator('#multiverse-name')).toHaveText('Bikram Gole');
    await focusedPage.locator('#hero-name').click();
    await focusedPage.clock.fastForward(9000);
    await expect(focusedPage.locator('#multiverse-name')).toHaveText('Albert Einstein');

    const reducedPage = await context.newPage();
    await reducedPage.emulateMedia({ reducedMotion: 'reduce' });
    await reducedPage.clock.install();
    await reducedPage.goto('/');
    await reducedPage.clock.fastForward(18000);
    await expect(reducedPage.locator('#multiverse-name')).toHaveText('Bikram Gole');
  });

  test('shows real screenshots for the three featured projects', async ({ page }) => {
    await page.goto('/');
    const previews = page.locator('.featured-project .project-preview img');
    await expect(previews).toHaveCount(3);
    for (const image of await previews.all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate(node => node.naturalWidth)).toBeGreaterThan(0);
    }
    const spotlight = page.locator('#project-spotlight');
    for (const name of ['SuperCode', 'KinaHub', 'Ytdaily']) {
      await expect(spotlight.getByRole('heading', { name })).toBeVisible();
    }
  });

  test('shows bundled visual previews for all nine archive projects', async ({ page }) => {
    await page.goto('/');
    const archive = page.locator('#project-spotlight .project-archive');
    await archive.locator('summary').click();
    const cards = archive.locator('.archive-grid article[data-project]');
    await expect(cards).toHaveCount(9);
    await expect(cards.locator('.archive-preview-image')).toHaveCount(9);
    for (const card of await cards.all()) {
      const image = card.locator('.archive-preview-image');
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate(node => node.naturalWidth)).toBeGreaterThan(0);
      expect(await image.getAttribute('src')).toMatch(/^assets\/projects\/[a-z0-9-]+\.webp$/);
      expect(await image.getAttribute('alt')).toBeTruthy();
      const ratio = await image.evaluate(node => node.getBoundingClientRect().width / node.getBoundingClientRect().height);
      expect(ratio).toBeCloseTo(1.6, 1);
    }
  });

  test('shows a project logo for every listed project', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('#project-spotlight article[data-project]');
    await expect(cards).toHaveCount(12);
    await page.locator('#project-spotlight .project-archive summary').click();
    const logos = cards.locator('.spotlight-logo');
    await expect(logos).toHaveCount(12);
    for (const logo of await logos.all()) {
      await logo.scrollIntoViewIfNeeded();
      await expect.poll(() => logo.evaluate(node => node.complete && node.naturalWidth > 0)).toBe(true);
      expect(await logo.getAttribute('src')).toMatch(/^assets\/logos\/logo-[a-z0-9-]+\.(png|svg)$/);
      expect(await logo.getAttribute('alt')).toBeTruthy();
    }
  });

  test('opens project details from previews and links public project repositories', async ({ page }) => {
    await page.goto('/');
    const archive = page.locator('#project-spotlight .project-archive');
    await archive.locator('summary').click();
    const dialog = page.locator('#project-detail-dialog');

    await page.locator('[data-project="supercode"] .project-preview-trigger').click();
    await expect(dialog.locator('#project-detail-title')).toHaveText('SuperCode');
    await expect(dialog.locator('#project-detail-tech li')).toHaveCount(4);
    await dialog.getByRole('button', { name: 'Close project details' }).click();

    for (const [slug, title, repo] of [
      ['binodlivestock', 'BinodLivestock', 'https://github.com/BikramGole/binodlivestock'],
      ['jillab', 'Jillab', 'https://github.com/BikramGole/jillabbhai'],
      ['snapcode', 'Snapcode', 'https://github.com/BikramGole/snapcode'],
      ['abyssal-oath', 'Abyssal Oath', 'https://github.com/Abyssal-oath/Abyssal']
    ]) {
      const card = archive.locator(`[data-project="${slug}"]`);
      await card.locator('.project-preview-trigger').click();
      await expect(dialog).toBeVisible();
      await expect(dialog.locator('#project-detail-title')).toHaveText(title);
      await expect(dialog.locator('#project-detail-description')).not.toBeEmpty();
      await expect(dialog.locator(`a[href="${repo}"]`)).toBeVisible();
      await dialog.getByRole('button', { name: 'Close project details' }).click();
      await expect(dialog).toBeHidden();
    }
  });

  test('enlarges the custom cursor on shake and keeps it above project dialogs', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const cursor = page.locator('.custom-cursor');
    await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('has-custom-cursor'))).toBe(true);
    await page.locator('[data-project="supercode"] .project-preview-trigger').click();
    await expect.poll(() => cursor.evaluate(node => node.parentElement?.id)).toBe('project-detail-dialog');

    await page.evaluate(async () => {
      for (const x of [700, 760, 700, 760, 700, 760, 700]) {
        document.dispatchEvent(new MouseEvent('mousemove', { clientX: x, clientY: 420 }));
        await new Promise(resolve => setTimeout(resolve, 55));
      }
    });
    await expect(cursor).toHaveClass(/is-shaking/);
    await page.locator('.project-detail-close').click();
    await expect.poll(() => cursor.evaluate(node => node.parentElement === document.body)).toBe(true);
  });

  test('keeps the 26-title media archive on recognizable, loaded local artwork', async ({ page }) => {
    await page.goto('/lab.html');
    const posters = page.locator('#culture-brain .card-poster img');
    await expect(posters).toHaveCount(26);
    for (const poster of await posters.all()) {
      await poster.scrollIntoViewIfNeeded();
      await expect.poll(() => poster.evaluate(node => node.naturalWidth), { timeout: 4000 }).toBeGreaterThan(0);
      expect(await poster.getAttribute('src')).toMatch(/^assets\/media\//);
    }
    await expect(page.locator('#culture-brain .category-block')).toHaveCount(4);
    await page.locator('#culture-brain .card').first().click();
    await expect(page.locator('#detailModal')).toHaveClass(/open/);
    await expect(page.locator('#detailContent')).toContainText('1984');
    await page.locator('#closeDetailBtn').click();
    await expect(page.locator('#detailModal')).not.toHaveClass(/open/);
  });

  test('keeps the terminal and quiz as separate, functional experiences', async ({ page }) => {
    await page.goto('/lab.html');
    const terminal = page.locator('#neo-terminal');
    const quiz = page.locator('#persona-quiz');
    await expect(terminal).toBeVisible();
    await expect(quiz).toBeVisible();
    expect(await terminal.evaluate(node => node.getBoundingClientRect().top)).toBeLessThan(await quiz.evaluate(node => node.getBoundingClientRect().top));
    await page.locator('#mini-terminal-input').fill('help');
    await page.locator('#mini-terminal-input').press('Enter');
    await expect(page.locator('#mini-terminal-output')).toContainText('whoami');
    await page.locator('#quiz-start').click();
    await expect(page.locator('.quiz-option')).toHaveCount(4);
    await page.locator('.quiz-option').first().click();
    await expect(page.locator('#quiz-progress')).toContainText('Question 2');
  });

  test('opens the command palette without theme actions and routes lab actions', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Control+k');
    await expect(page.locator('#command-palette')).toHaveClass(/open/);
    const labels = await page.locator('.command-result').allTextContents();
    expect(labels.join(' ').toLowerCase()).not.toMatch(/theme|dark mode|light mode/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#command-palette')).not.toHaveClass(/open/);
    await page.keyboard.press('Control+k');
    await page.locator('.command-result').filter({ hasText: 'Culture archive' }).click();
    await expect(page).toHaveURL(/\/lab\.html#culture-brain$/);
    await expect(page.locator('#culture-brain')).toBeInViewport();
  });

  test('moves Culture + Brain Fuel and Personal Lab onto a standalone lab page', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto('/');
    await expect(page.locator('body')).toHaveAttribute('data-page', 'home');
    await expect(page.locator('#culture-brain, #personal-lab, #neo-terminal, #persona-quiz, #cbf-culture-portal')).toHaveCount(0);
    await expect(page.locator('#project-detail-dialog')).toHaveCount(1);
    await expect(page.locator('script[src="js/culture.js"]')).toHaveCount(0);
    await expect(page.locator('.site-header a[href="lab.html#culture-brain"]')).toBeVisible();
    await expect(page.locator('.site-header a[href="lab.html#personal-lab"]')).toBeVisible();
    await expect(page.locator('.section-rail a[aria-label="Lab"]')).toHaveAttribute('href', 'lab.html#personal-lab');

    await page.goto('/lab.html');
    await expect(page).toHaveTitle(/Bikram Gole \| Culture \+ Lab/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Culture \+ Brain Fuel archive/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.bikramgole.com.np/lab.html');
    await expect(page.locator('body')).toHaveAttribute('data-page', 'lab');
    await expect(page.locator('#culture-brain')).toBeVisible();
    await expect(page.locator('#personal-lab')).toBeVisible();
    await expect(page.locator('#neo-terminal')).toBeVisible();
    await expect(page.locator('#persona-quiz')).toBeVisible();
    await expect(page.locator('#cbf-culture-portal')).toBeAttached();
    await expect(page.locator('#project-detail-dialog')).toHaveCount(0);
    await expect(page.locator('script[src="js/culture.js"]')).toHaveCount(1);
    await expect(page.locator('.site-header')).toBeVisible();
    await expect(page.locator('.site-footer')).toBeVisible();
    await expect(page.locator('.section-rail')).toBeAttached();
    await expect(page.locator('#music-overlay')).toBeAttached();
    await expect(page.locator('.site-header a[href="index.html#hero-zone"]')).toHaveCount(1);
    await expect(page.locator('.site-header a[href="index.html#project-spotlight"]')).toHaveCount(1);
    await expect(page.locator('.section-rail a[aria-label="Lab"]')).toHaveAttribute('aria-current', 'page');
    await page.keyboard.press('Control+k');
    await expect(page.locator('#command-palette')).toHaveClass(/open/);
    await page.keyboard.press('Escape');
    expect(pageErrors).toEqual([]);
  });

  test('hides the quick dock over the footer on every page', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    const dock = page.locator('.section-rail');
    for (const path of ['/', '/about.html', '/contact.html', '/lab.html']) {
      await page.goto(path);
      await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
      if (path === '/') {
        await page.evaluate(() => {
          const hero = document.querySelector('#hero-zone').getBoundingClientRect();
          window.scrollTo({ top: window.scrollY + hero.bottom + 12, behavior: 'instant' });
        });
      }
      await expect(dock, `dock should appear on ${path}`).toBeVisible();
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await expect(dock, `dock should hide over the footer on ${path}`).toBeHidden();
      await expect(page.locator('.site-footer'), `footer should remain reachable on ${path}`).toBeInViewport();
    }
  });

  test('keeps repository data and contribution activity connected to GitHub', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#github-live')).toContainText('github.com/BikramGole');
    await expect(page.locator('#github-live a[href="https://github.com/BikramGole"]')).toHaveCount(1);
    await expect(page.locator('#contribution-graph')).toBeAttached();
    await expect(page.locator('#repo-grid')).toBeAttached();
    await expect.poll(() => page.locator('#repo-grid a[href*="github.com/"]').count(), { timeout: 10000 }).toBeGreaterThanOrEqual(3);
  });

  test('keeps the About and Contact pages on the same Cosmic Drift system', async ({ page }) => {
    await page.goto('/about.html');
    await expect(page.locator('body')).toHaveAttribute('data-page', 'about');
    await expect(page.locator('#hero-name')).toContainText('Aura Farmer');
    await expect(page.locator('#header-theme-select, #theme-cycle-btn, [data-theme]')).toHaveCount(0);
    await page.goto('/contact.html');
    await expect(page.locator('body')).toHaveAttribute('data-page', 'contact');
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(2);
    for (const host of ['github.com/BikramGole', 'linkedin.com/in/bikramgole', 'youtube.com/@Genibik', 'leetcode.com/u/bikramgole']) {
      await expect(page.locator(`a[href*="${host}"]`)).toHaveCount(1);
    }
  });

  test('keeps the music overlay available at narrow widths', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Open section menu' }).click();
    await page.locator('#nav-music-btn').click();
    await expect(page.locator('#music-overlay')).toHaveClass(/open/);
    const widths = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth,
      viewport: innerWidth,
      panel: Math.round(document.querySelector('#mo-panel').getBoundingClientRect().width)
    }));
    expect(widths.document).toBe(widths.viewport);
    expect(widths.panel).toBeLessThanOrEqual(widths.viewport);
  });

  test('connects the constellation graph, YouTube radar, toolkit, and shipped projects', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto('/');
    await expect(page.locator('#orbit-map .orbit-node')).toHaveCount(35);
    await expect(page.locator('#orbit-map .orbit-edge')).not.toHaveCount(0);
    await expect(page.locator('.radar-card')).toHaveCount(6);
    await expect(page.locator('#radar-grid')).not.toContainText('AI Explained');
    await expect(page.locator('#radar-grid')).toContainText('Vaibhav Sisinty');
    await expect(page.locator('#radar-grid')).toContainText('Vivek Mishra');
    await expect(page.locator('#orbit-inspector')).toContainText('Every signal connects.');
    await expect(page.locator('#ai-constellation')).not.toContainText('Gongabu');

    await page.locator('[data-orbit-filter="project"]').click();
    await expect(page.locator('#orbit-status')).toContainText('12 of 35 nodes shown');
    const mapLogos = page.locator('#orbit-map .orbit-node--project .orbit-node-logo');
    await expect(mapLogos).toHaveCount(12);
    for (const logo of await mapLogos.all()) {
      const href = await logo.getAttribute('href');
      expect(href).toMatch(/^assets\/logos\/logo-[a-z0-9-]+\.(png|svg)$/);
      await expect.poll(async () => page.evaluate(async src => (await fetch(src)).ok, href)).toBe(true);
    }
    await page.locator('[data-orbit-filter="all"]').click();
    await page.locator('#orbit-search').fill('visual inspection');
    await expect(page.locator('#orbit-status')).toContainText('1 of 35 nodes shown for “visual inspection”');
    await page.locator('#orbit-reset').click();
    await expect(page.locator('#orbit-status')).toHaveText('35 nodes · 104 connections');

    await page.locator('#orbit-map [data-orbit-node="kinahub"]').click();
    await expect(page.locator('#orbit-inspector h3')).toHaveText('KinaHub');
    await page.locator('#orbit-inspector [data-orbit-action="project"]').click();
    await expect(page.locator('#project-detail-dialog')).toBeVisible();
    await expect(page.locator('#project-detail-title')).toHaveText('KinaHub');
    await page.locator('.project-detail-close').click();
    await expect(page.locator('#orbit-inspector [data-orbit-action="project"]')).toBeFocused();

    await page.locator('[data-radar-id="fireship"]').click();
    await expect(page.locator('#radar-dialog')).toBeVisible();
    await expect(page.locator('#radar-dialog-title')).toHaveText('Fireship');
    await page.locator('#radar-dialog-map').click();
    await expect(page.locator('#radar-dialog')).toBeHidden();
    await expect(page.locator('#orbit-inspector h3')).toHaveText('Fireship');
    await expect(page.locator('#orbit-map [data-orbit-node="fireship"]')).toBeFocused();

    await page.locator('#orbit-map [data-orbit-node="abyssal-oath"]').click();
    await expect(page.locator('#orbit-inspector h3')).toHaveText('Abyssal Oath');
    await expect(page.locator('#orbit-inspector .orbit-inspector-logo img')).toHaveAttribute('src', 'assets/logos/logo-abyssal-oath.svg');
    await page.locator('#orbit-inspector [data-orbit-action="project"]').click();
    await expect(page.locator('#project-detail-title')).toHaveText('Abyssal Oath');
    await page.locator('.project-detail-close').click();
    await expect(page.locator('#orbit-inspector [data-orbit-action="project"]')).toBeFocused();

    await expect(page.locator('.toolkit-tab')).toHaveCount(3);
    await expect(page.locator('.toolkit-tool')).toHaveCount(4);
    await page.locator('#toolkit-tab-web').click();
    await expect(page.locator('.toolkit-tool')).toHaveCount(5);
    await page.locator('[data-toolkit-tool="django"]').click();
    await expect(page.locator('#toolkit-inspector h3')).toHaveText('Django');
    await expect(page.locator('#toolkit-inspector')).toContainText('KinaHub');
    await page.locator('#toolkit-inspector [data-toolkit-action="project"]').first().click();
    await expect(page.locator('#project-detail-dialog')).toBeVisible();
    await expect(page.locator('#project-detail-title')).toHaveText('KinaHub');
    await page.locator('.project-detail-close').click();

    await page.locator('#toolkit-tab-exploring').click();
    await expect(page.locator('.toolkit-tool')).toHaveCount(3);
    await expect(page.locator('#toolkit-list')).toContainText('Useful AI');
    await expect(page.locator('#toolkit-list')).toContainText('Automation');
    await expect(page.locator('#toolkit-list')).toContainText('Open Source');
    expect(pageErrors).toEqual([]);
  });

  test('turns the constellation into a searchable directory on narrow screens', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.locator('#orbit-map-wrap')).toBeHidden();
    await expect(page.locator('#orbit-directory')).toBeVisible();
    await expect(page.locator('.orbit-dir-item')).toHaveCount(35);
    await page.locator('[data-orbit-filter="project"]').click();
    await expect(page.locator('.orbit-dir-item')).toHaveCount(12);
    await expect(page.locator('#orbit-directory .orbit-dir-logo img')).toHaveCount(12);
    await page.locator('.orbit-dir-item[data-orbit-target="abyssal-oath"]').click();
    await expect(page.locator('#orbit-inspector h3')).toHaveText('Abyssal Oath');
    await expect(page.locator('#orbit-inspector .orbit-inspector-logo img')).toHaveAttribute('src', 'assets/logos/logo-abyssal-oath.svg');
    await page.locator('[data-orbit-filter="tool"]').click();
    await expect(page.locator('.orbit-dir-item')).toHaveCount(9);
    await page.locator('.orbit-dir-item[data-orbit-target="python"]').click();
    await expect(page.locator('#orbit-inspector h3')).toHaveText('Python');
    await page.locator('#orbit-inspector [data-orbit-action="toolkit"]').click();
    await expect(page.locator('#toolkit-inspector h3')).toHaveText('Python');
    await expect(page.locator('[data-toolkit-tool="python"]')).toBeFocused();
    await page.locator('.radar-open').first().click();
    await expect(page.locator('#radar-dialog')).toBeVisible();
    await page.locator('#radar-dialog-map').click();
    await expect(page.locator('.orbit-dir-item[data-orbit-target="matt-wolfe"]')).toBeFocused();
  });

  test('surfaces Culture and The Lab through discovery cards and contextual next links', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto('/');

    await expect(page.locator('#discover-orbit .discover-card')).toHaveCount(2);
    const order = await page.evaluate(() => {
      const siblings = [...document.querySelector('main').children];
      return ['about-orbit', 'discover-orbit', 'ai-constellation'].map(id => siblings.indexOf(document.getElementById(id)));
    });
    expect(order[0]).toBeGreaterThanOrEqual(0);
    expect(order[0]).toBeLessThan(order[1]);
    expect(order[1]).toBeLessThan(order[2]);

    const cultureCard = page.getByRole('link', { name: 'Culture + Brain Fuel Explore my collection' });
    await expect(cultureCard).toHaveAttribute('href', 'lab.html#culture-brain');
    await expect(cultureCard).toContainText('Books, movies, games and anime that shape how I think.');
    await expect(cultureCard).toContainText('Explore my collection');
    const labCard = page.getByRole('link', { name: 'The Lab Enter the Lab' });
    await expect(labCard).toHaveAttribute('href', 'lab.html#personal-lab');
    await expect(labCard).toContainText('Experiments, interactive tools and things I build beyond ordinary projects.');
    await expect(labCard).toContainText('Enter the Lab');

    await page.locator('#discover-orbit').scrollIntoViewIfNeeded();
    await expect.poll(() => page.locator('#discover-orbit img').evaluateAll(images => (
      images.length === 4 && images.every(image => image.complete && image.naturalWidth > 0)
    ))).toBe(true);

    await cultureCard.click();
    await expect(page).toHaveURL(/\/lab\.html#culture-brain$/);
    await expect(page.locator('#culture-brain')).toBeInViewport();
    await expect(page.locator('#culture-brain .section-next a')).toHaveAttribute('href', '#personal-lab');
    await expect(page.locator('#culture-brain .section-next a')).toContainText('Explore the Lab');
    await expect(page.locator('#personal-lab > .section-next a')).toHaveAttribute('href', '#culture-brain');
    await expect(page.locator('#personal-lab > .section-next a')).toContainText('Discover Culture');

    await page.goto('/');
    await page.getByRole('link', { name: 'The Lab Enter the Lab' }).click();
    await expect(page).toHaveURL(/\/lab\.html#personal-lab$/);
    await expect(page.locator('#personal-lab')).toBeInViewport();

    await page.goto('/');
    const workNext = page.locator('#project-spotlight .section-next a');
    await expect(workNext).toHaveAttribute('href', 'lab.html#personal-lab');
    await expect(workNext).toContainText('Explore the Lab');
    await workNext.click();
    await expect(page).toHaveURL(/\/lab\.html#personal-lab$/);

    await page.goto('/about.html');
    const aboutNext = page.locator('main > .section-next a');
    await expect(aboutNext).toHaveAttribute('href', 'index.html#project-spotlight');
    await expect(aboutNext).toContainText('Explore my work');
    await aboutNext.click();
    await expect(page).toHaveURL(/\/index\.html#project-spotlight$/);
    await expect(page.locator('#project-spotlight')).toBeInViewport();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.locator('#discover-orbit').scrollIntoViewIfNeeded();
    const cards = await page.locator('#discover-orbit .discover-card').evaluateAll(nodes => nodes.map(node => {
      const rect = node.getBoundingClientRect();
      return { top: rect.top, left: rect.left, right: rect.right };
    }));
    expect(cards).toHaveLength(2);
    expect(cards[0].top).toBeLessThan(cards[1].top);
    for (const card of cards) {
      expect(card.left).toBeGreaterThanOrEqual(0);
      expect(card.right).toBeLessThanOrEqual(390);
    }
    expect(pageErrors).toEqual([]);
  });

  test('provides complete footer navigation and working targets on every page', async ({ page }) => {
    const footers = {
      '/': {
        labels: ['Home', 'Work', 'Culture', 'Lab', 'About', 'Contact'],
        hrefs: ['index.html', '#project-spotlight', 'lab.html#culture-brain', 'lab.html#personal-lab', 'about.html', 'contact.html']
      },
      '/lab.html': {
        labels: ['Home', 'Work', 'Culture', 'Lab', 'About', 'Contact'],
        hrefs: ['index.html', 'index.html#project-spotlight', '#culture-brain', '#personal-lab', 'about.html', 'contact.html']
      },
      '/about.html': {
        labels: ['Home', 'Work', 'Culture', 'Lab', 'About', 'Contact'],
        hrefs: ['index.html#hero-zone', 'index.html#project-spotlight', 'lab.html#culture-brain', 'lab.html#personal-lab', 'about.html', 'contact.html']
      },
      '/contact.html': {
        labels: ['Home', 'Work', 'Culture', 'Lab', 'About', 'Contact'],
        hrefs: ['index.html#hero-zone', 'index.html#project-spotlight', 'lab.html#culture-brain', 'lab.html#personal-lab', 'about.html', 'contact.html']
      }
    };
    const targets = new Set();
    for (const [path, expected] of Object.entries(footers)) {
      await page.goto(path);
      const links = page.locator('.site-footer .footer-nav a');
      await expect(links).toHaveCount(6);
      expect((await links.allTextContents()).map(text => text.trim())).toEqual(expected.labels);
      const hrefs = await links.evaluateAll(nodes => nodes.map(node => node.getAttribute('href')));
      expect(hrefs).toEqual(expected.hrefs);
      for (const href of hrefs) targets.add(new URL(href, page.url()).href);
    }

    for (const url of targets) {
      const target = new URL(url);
      const response = await page.request.get(`${target.origin}${target.pathname}`);
      expect(response.ok(), `route should load: ${target.pathname}`).toBe(true);
      if (target.hash) {
        await page.goto(url);
        await expect(page.locator(target.hash), `anchor should exist: ${url}`).toHaveCount(1);
      }
    }

    await page.setViewportSize({ width: 320, height: 800 });
    for (const path of Object.keys(footers)) {
      await page.goto(path);
      const layout = await page.evaluate(() => {
        const nav = document.querySelector('.site-footer .footer-nav').getBoundingClientRect();
        return {
          viewport: innerWidth,
          document: document.documentElement.scrollWidth,
          navLeft: nav.left,
          navRight: nav.right
        };
      });
      expect(layout.document, `footer overflow on ${path}`).toBe(layout.viewport);
      expect(layout.navLeft, `footer nav left edge on ${path}`).toBeGreaterThanOrEqual(0);
      expect(layout.navRight, `footer nav right edge on ${path}`).toBeLessThanOrEqual(layout.viewport);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/contact.html');
    await page.locator('.site-footer .footer-nav a', { hasText: 'Culture' }).click();
    await expect(page).toHaveURL(/\/lab\.html#culture-brain$/);
    await expect(page.locator('#culture-brain')).toBeInViewport();
  });
});
