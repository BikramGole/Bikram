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

  test('loads and controls all eight Multiverse portraits', async ({ page }) => {
    await page.goto('/');
    const picker = page.locator('#multiverse-selector');
    const thumbnails = picker.locator('.multiverse-thumb');
    await expect(thumbnails).toHaveCount(8);
    await expect(page.locator('#multiverse-current')).toHaveText('01');
    await expect(page.locator('#multiverse-name')).toHaveText('Bikram Gole');
    const names = ['Bikram Gole', 'Albert Einstein', 'Elon Musk', 'Goku', 'Neo', 'Napoleon', 'Isaac Newton', 'Steve Jobs'];

    for (let index = 0; index < names.length; index += 1) {
      const thumbnail = thumbnails.nth(index);
      await expect.poll(() => thumbnail.locator('img').evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
      expect(await thumbnail.locator('img').getAttribute('src')).toMatch(/^assets\/Bikram-pic\/.+\.webp$/);
      await thumbnail.click();
      await expect(page.locator('#multiverse-name')).toHaveText(names[index]);
      await expect(page.locator('#multiverse-current')).toHaveText(String(index + 1).padStart(2, '0'));
      await expect(thumbnail).toHaveAttribute('aria-pressed', 'true');
    }
    await page.locator('#multiverse-previous').click();
    await expect(page.locator('#multiverse-name')).toHaveText('Isaac Newton');
    await page.locator('#multiverse').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#multiverse-name')).toHaveText('Steve Jobs');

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
    await expect(page.locator('script[src="culture.js"]')).toHaveCount(0);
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
    await expect(page.locator('script[src="culture.js"]')).toHaveCount(1);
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
});
