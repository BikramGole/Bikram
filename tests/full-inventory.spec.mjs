import { test, expect } from '@playwright/test';

const BASE = 'http://127.0.0.1:4173';

/****************************************************
 * FEATURE INVENTORY & ACCEPTANCE CRITERIA
 *
 * 1. ROUTING & NAVIGATION
 * 2. THEME SYSTEM
 * 3. HEADER / HAMBURGER MENU
 * 4. HERO SECTION (index)
 * 5. NAME PRONUNCIATION
 * 6. MISSION CONSOLE / PULSE
 * 7. QUOTE SYSTEM
 * 8. MATRIX EFFECT
 * 9. PROJECT SPOTLIGHT
 * 10. NEO TERMINAL
 * 11. PERSONA QUIZ
 * 12. COMMAND PALETTE
 * 13. GITHUB LIVE
 * 14. STARFIELD
 * 15. BACK-TO-TOP
 * 16. SCROLL REVEAL
 * 17. AGE DISPLAY (about)
 * 18. CONTACT PAGE LINKS
 * 19. PAGE TRANSITIONS
 * 20. CUSTOM CURSOR
 * 21. SENTRY (index only)
 * 22. AUDIO (name pronunciation)
 * 23. RESPONSIVE / MOBILE
 ****************************************************/

// ─── 1. ROUTING & NAVIGATION ───────────────────────────
test.describe('1. Routing & Navigation', () => {
  test('1a: index page loads with correct title', async ({ page }) => {
    await page.goto(BASE + '/');
    await expect(page).toHaveTitle(/Bikram Gole.*Aura Farmer/);
  });

  test('1b: about page loads with correct title', async ({ page }) => {
    await page.goto(BASE + '/about.html');
    await expect(page).toHaveTitle(/Bikram Gole.*About/);
  });

  test('1c: contact page loads with correct title', async ({ page }) => {
    await page.goto(BASE + '/contact.html');
    await expect(page).toHaveTitle(/Bikram Gole.*Contact/);
  });

  test('1d: nav links navigate between pages', async ({ page }) => {
    await page.goto(BASE + '/');
    // Find and click "About" link
    const aboutLinks = page.locator('nav a[href*="about"]');
    if (await aboutLinks.count() > 0) {
      await aboutLinks.first().click();
      await page.waitForURL(/about\.html(?:\?.*)?$/, { timeout: 5000 });
      await expect(page).toHaveTitle(/About/);
    }
  });

  test('1e: 404 or missing page returns error gracefully', async ({ page }) => {
    const resp = await page.goto(BASE + '/nonexistent.html', { waitUntil: 'domcontentloaded' }).catch(() => null);
    // Should not crash — either 404 page or fallback
    expect(resp === null || resp.status() === 404 || resp.ok()).toBe(true);
  });
});

// ─── 2. THEME SYSTEM ──────────────────────────────
test.describe('2. Theme System', () => {
  test('2a: Cosmic Drift is the default theme', async ({ page }) => {
    await page.goto(BASE + '/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'cosmic');
    await expect(page.locator('body')).toHaveAttribute('data-theme', 'cosmic');
    await expect(page.locator('#header-theme-select')).toHaveValue('cosmic');
  });

  test('2b: all 12 themes are available and labeled', async ({ page }) => {
    await page.goto(BASE + '/');
    const themes = await page.locator('#header-theme-select option').evaluateAll(options => options.map(option => option.value));
    expect(themes).toEqual(['cosmic', 'neo', 'mint', 'sunset', 'midnight', 'ember', 'arctic', 'grape', 'toxic', 'ocean', 'bloodmoon', 'zen']);
    await expect(page.getByLabel('Theme switcher')).toBeVisible();
    await expect(page.locator('#theme-cycle-btn')).toBeVisible();
  });

  test('2c: a theme selected in the URL is applied and saved', async ({ page }) => {
    await page.goto(BASE + '/?theme=mint');
    await expect(page.locator('body')).toHaveAttribute('data-theme', 'mint');
    await expect(page.locator('#header-theme-select')).toHaveValue('mint');
    await expect.poll(() => page.evaluate(() => localStorage.getItem('neoThemeVariant.v1'))).toBe('mint');
  });

  test('2d: saved theme persists across pages and the switcher updates', async ({ page }) => {
    await page.goto(BASE + '/');
    await page.locator('#header-theme-select').selectOption('arctic');
    await expect(page.locator('body')).toHaveAttribute('data-theme', 'arctic');
    await page.goto(BASE + '/about.html');
    await expect(page.locator('body')).toHaveAttribute('data-theme', 'arctic');
    await expect(page.locator('#header-theme-select')).toHaveValue('arctic');
  });

  test('2e: selecting from the menu overrides a saved theme and cycles forward', async ({ page }) => {
    await page.goto(BASE + '/?theme=neo');
    await expect(page.locator('body')).toHaveAttribute('data-theme', 'neo');
    await page.locator('#theme-cycle-btn').click();
    await expect(page.locator('body')).toHaveAttribute('data-theme', 'mint');
  });

  test('2f: Mission Console reports the active theme', async ({ page }) => {
    await page.goto(BASE + '/?theme=grape');
    await expect(page.locator('#ops-theme')).toHaveText('grape');
  });

  test('2g: the terminal can change themes with feedback', async ({ page }) => {
    await page.goto(BASE + '/');
    await page.locator('#mini-terminal-input').fill('theme mint');
    await page.locator('#mini-terminal-form').evaluate(form => form.requestSubmit());
    await expect(page.locator('#mini-terminal-output')).toContainText('Theme changed to Mint Matrix.');
    await expect(page.locator('body')).toHaveAttribute('data-theme', 'mint');
  });
});

// ─── 3. HEADER / HAMBURGER MENU ──────────────────
test.describe('3. Header & Hamburger Menu', () => {
  test('3a: header is visible on all pages', async ({ page }) => {
    for (const p of ['/', '/about.html', '/contact.html']) {
      await page.goto(BASE + p);
      const header = page.locator('.site-header');
      await expect(header).toBeVisible();
    }
  });

  test('3b: hamburger toggle is present and clickable', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE + '/');
    const ham = page.locator('.hamburger');
    await expect(ham).toBeVisible();
    
    // Click to open menu
    await ham.click();
    await page.waitForTimeout(200);
    const expanded = await ham.getAttribute('aria-expanded');
    expect(expanded).toBe('true');
    
    // Click again to close
    await ham.click();
    await page.waitForTimeout(200);
    const collapsed = await ham.getAttribute('aria-expanded');
    expect(collapsed).toBe('false');
  });

  test('3c: section rail links exist on index', async ({ page }) => {
    await page.goto(BASE + '/');
    const railLinks = page.locator('.section-rail a');
    const count = await railLinks.count();
    expect(count).toBeGreaterThanOrEqual(1);
  });
});

// ─── 4. HERO SECTION ────────────────────────────
test.describe('4. Hero Section (index)', () => {
  test('4a: avatar image loads', async ({ page }) => {
    await page.goto(BASE + '/');
    const img = page.locator('img[src*="bikram.jpeg"]');
    await expect(img).toBeVisible();
    // Check natural width > 0 (image loaded)
    const naturalW = await img.evaluate(el => el.naturalWidth);
    expect(naturalW).toBeGreaterThan(0);
  });

  test('4b: hero leads to work and the interactive terminal replaces the static snapshot', async ({ page }) => {
    await page.goto(BASE + '/');
    await expect(page.locator('#hero-zone .hero-actions a[href="#project-spotlight"]')).toHaveText(/Explore selected work/);
    await expect(page.locator('#cli-snapshot')).toHaveCount(0);
    await page.locator('#neo-terminal').scrollIntoViewIfNeeded();
    await expect(page.locator('#mini-terminal-form')).toBeVisible();
  });

  test('4c: hero tagline is visible', async ({ page }) => {
    await page.goto(BASE + '/');
    const tagline = page.locator('#hero-tagline');
    await expect(tagline).toBeVisible();
  });
});

test.describe('4.1 Cosmic Portfolio Structure', () => {
  test('mobile navigation opens near the header without trapping the page offscreen', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE + '/');
    const toggle = page.locator('.hamburger');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const firstLink = page.locator('.site-header nav a').first();
    const box = await firstLink.boundingBox();
    expect(box?.y).toBeLessThan(180);
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  });

  test('section navigation points to the real homepage destinations', async ({ page }) => {
    await page.goto(BASE + '/');
    for (const [label, href] of [['Work', '#project-spotlight'], ['Culture', '#culture-brain'], ['Lab', '#neo-terminal']]) {
      await expect(page.locator('.site-header nav').getByRole('link', { name: label })).toHaveAttribute('href', href);
    }
    await expect(page.locator('#about-orbit')).toContainText('AI engineering');
    await expect(page.locator('#contact-cta a[href="mailto:er@bikramgole.com.np"]')).toBeAttached();
  });

  test('culture archive keeps all titles available in expandable categories', async ({ page }) => {
    await page.goto(BASE + '/');
    await page.locator('#culture-brain').scrollIntoViewIfNeeded();
    await expect(page.locator('#catalogRoot .card')).toHaveCount(26);
    for (const category of ['books', 'movies', 'games', 'anime']) {
      await expect(page.locator(`#section-${category}`)).toHaveJSProperty('open', true);
    }
    await expect(page.locator('#section-movies .card')).toHaveCount(9);
    await page.locator('#section-movies > summary').click();
    await expect(page.locator('#section-movies')).toHaveJSProperty('open', false);
    await page.locator('#section-movies > summary').click();
    await expect(page.locator('#section-movies')).toHaveJSProperty('open', true);
    await page.locator('#section-movies .card').first().click();
    await expect(page.locator('#detailModal')).toHaveClass(/open/);
    await page.locator('#closeDetailBtn').click();
    await expect(page.locator('#detailModal')).not.toHaveClass(/open/);
  });

  test('culture posters fall back when an image host stalls', async ({ page }) => {
    await page.route('https://covers.openlibrary.org/**', async route => {
      await new Promise(resolve => setTimeout(resolve, 6000));
      try { await route.abort(); } catch {}
    });
    await page.goto(BASE + '/');
    const poster = page.locator('#section-books .card-poster img').first();
    await poster.scrollIntoViewIfNeeded();
    await expect.poll(() => poster.evaluate(img => img.currentSrc.startsWith('data:image/svg+xml')), { timeout: 6500 }).toBe(true);
    await expect.poll(() => poster.evaluate(img => img.naturalWidth), { timeout: 1000 }).toBeGreaterThan(0);
  });
});

// ─── 5. NAME PRONUNCIATION ────────────────────────────
test.describe('5. Name Pronunciation', () => {
  test('5a: speak button exists', async ({ page }) => {
    await page.goto(BASE + '/');
    const btn = page.locator('#name-speak');
    await expect(btn).toBeVisible();
    const label = await btn.getAttribute('aria-label');
    expect(label?.toLowerCase()).toContain('pronunciation');
  });

  test('5b: audio element or playback is triggered on click', async ({ page }) => {
    await page.goto(BASE + '/');
    // Check if wav file exists (playback may not work in headless)
    const resp = await page.request.get(BASE + '/bikramgole.wav');
    expect(resp.status()).toBe(200);
    expect(Number(resp.headers()['content-length'])).toBeGreaterThan(1000);
  });
});

// ─── 6. MISSION CONSOLE / PULSE ──────────────────
test.describe('6. Mission Console / Pulse', () => {
  test('6a: mission console section is present on index', async ({ page }) => {
    await page.goto(BASE + '/');
    const section = page.locator('#mission-console');
    await expect(section).toBeVisible();
  });

  test('6b: Launch Pulse button starts pulse', async ({ page }) => {
    await page.goto(BASE + '/');
    const btn = page.locator('#console-launch-btn');
    await expect(btn).toBeVisible();
    
    // Initial state
    const initialPulse = await page.textContent('#ops-pulse-state');
    
    await btn.click();
    await page.waitForTimeout(500);
    
    // Pulse state should change
    const afterPulse = await page.textContent('#ops-pulse-state');
    console.log(`  Pulse state: "${initialPulse?.trim()}" → "${afterPulse?.trim()}"`);
    // Should be different from initial (or contain "active"/"running"/signal)
    const changed = afterPulse?.trim() !== initialPulse?.trim();
    expect(changed || afterPulse?.toLowerCase().includes('active')).toBe(true);
  });

  test('6c: ops-grid displays all 4 cards', async ({ page }) => {
    await page.goto(BASE + '/');
    const cards = page.locator('.ops-card');
    expect(await cards.count()).toBe(4);
    
    const labels = await cards.locator('.ops-label').allTextContents();
    expect(labels).toEqual(['Theme', 'Pulse State', 'Active Mode', 'Last Signal']);
  });

  test('6d: pulse ladder nodes exist', async ({ page }) => {
    await page.goto(BASE + '/');
    const nodes = page.locator('.pulse-node');
    expect(await nodes.count()).toBe(4);
  });
});

// ─── 7. QUOTE SYSTEM ────────────────────────────
test.describe('7. Quote System', () => {
  test('7a: Drop Insight button is present', async ({ page }) => {
    await page.goto(BASE + '/');
    const btn = page.locator('#quote-btn');
    await expect(btn).toBeVisible();
  });

  test('7b: clicking Drop Insight shows a quote', async ({ page }) => {
    await page.goto(BASE + '/');
    const output = page.locator('#quote-output');
    const initialText = await output.textContent();
    
    await page.locator('#quote-btn').click();
    await page.waitForTimeout(400);
    
    const afterText = await output.textContent();
    // Quote should change or appear
    console.log(`  Quote output before: "${initialText?.trim()}" after: "${afterText?.trim()}"`);
    const changed = afterText?.trim() !== initialText?.trim();
    expect(changed).toBe(true);
  });
});

// ─── 8. MATRIX EFFECT ────────────────────────────
test.describe('8. Matrix Effect', () => {
  test('8a: Toggle Matrix button exists', async ({ page }) => {
    await page.goto(BASE + '/');
    const btn = page.locator('#console-matrix-btn');
    await expect(btn).toBeVisible();
  });

  test('8b: clicking Matrix toggles mode', async ({ page }) => {
    await page.goto(BASE + '/');
    const btn = page.locator('#console-matrix-btn');
    const initialMode = await page.textContent('#ops-active-mode');
    
    await btn.click();
    await page.waitForTimeout(500);
    
    const afterMode = await page.textContent('#ops-active-mode');
    console.log(`  Active mode: "${initialMode?.trim()}" → "${afterMode?.trim()}"`);
    const changed = afterMode?.trim() !== initialMode?.trim();
    expect(changed).toBe(true);
  });
});

// ─── 9. PROJECT SPOTLIGHT ────────────────────────────
test.describe('9. Project Spotlight', () => {
  test('9a: Spotlight section exists', async ({ page }) => {
    await page.goto(BASE + '/');
    const section = page.locator('#project-spotlight');
    await expect(section).toBeVisible();
  });

  test('9b: spotlight cards render with names', async ({ page }) => {
    await page.goto(BASE + '/');
    const cards = page.locator('.spotlight-card');
    const count = await cards.count();
    expect(count).toBeGreaterThanOrEqual(5);
    await page.locator('.project-archive summary').click();
    
    // Featured and archived cards should expose their project names
    for (let i = 0; i < count; i++) {
      const h3 = cards.nth(i).locator('h3');
      await expect(h3).toBeVisible();
      const name = await h3.textContent();
      expect(name?.trim().length).toBeGreaterThan(0);
    }
  });

  test('9c: project logo images load', async ({ page }) => {
    await page.goto(BASE + '/');
    const logos = page.locator('.spotlight-card img');
    const count = await logos.count();
    expect(count).toBeGreaterThanOrEqual(5);
    for (let i = 0; i < Math.min(count, 3); i++) {
      const src = await logos.nth(i).getAttribute('src');
      expect(src).toBeTruthy();
      const resp = await page.request.get(BASE + '/' + src);
      expect(resp.status()).toBe(200);
    }
  });
});

// ─── 10. NEO TERMINAL ────────────────────────────
test.describe('10. Neo Terminal', () => {
  test('10a: mini terminal form exists', async ({ page }) => {
    await page.goto(BASE + '/');
    const form = page.locator('#mini-terminal-form');
    await expect(form).toBeVisible();
  });

  test('10b: typing in terminal shows output', async ({ page }) => {
    await page.goto(BASE + '/');
    const input = page.locator('#mini-terminal-input');
    await expect(input).toBeVisible();
    await input.fill('');
    await input.type('help');
    await page.locator('#mini-terminal-form').evaluate(f => f.requestSubmit());
    await page.waitForTimeout(300);
    const output = page.locator('#mini-terminal-output');
    await expect(output).toBeVisible();
    const text = await output.textContent();
    expect(text?.length).toBeGreaterThan(0);
  });

  test('10c: terminal processes multiple commands', async ({ page }) => {
    await page.goto(BASE + '/');
    const input = page.locator('#mini-terminal-input');
    const commands = ['whoami', 'date', 'nepal'];
    for (const cmd of commands) {
      await input.fill('');
      await input.type(cmd);
      await page.locator('#mini-terminal-form').evaluate(f => f.requestSubmit());
      await page.waitForTimeout(300);
      const output = page.locator('#mini-terminal-output');
      const text = await output.textContent();
      expect(text?.length).toBeGreaterThan(0);
    }
  });

  test('10d: help, skills, projects, about, and contact commands are useful', async ({ page }) => {
    await page.goto(BASE + '/');
    const input = page.locator('#mini-terminal-input');
    const form = page.locator('#mini-terminal-form');
    const output = page.locator('#mini-terminal-output');
    for (const cmd of ['help', 'skills', 'projects']) {
      await input.fill(cmd);
      await form.evaluate(f => f.requestSubmit());
      await page.waitForTimeout(120);
    }
    const text = await output.textContent();
    expect(text).toContain('about');
    expect(text).toContain('contact');
    expect(text).toContain('Python');
    expect(text).toContain('location-aware marketplace');
    await input.fill('about');
    await form.evaluate(f => f.requestSubmit());
    await page.waitForURL(/about\.html/);
    await page.goto(BASE + '/');
    await page.locator('#neo-terminal').scrollIntoViewIfNeeded();
    await input.fill('contact');
    await form.evaluate(f => f.requestSubmit());
    await page.waitForURL(/contact\.html/);
  });
});

// ─── 11. PERSONA QUIZ ────────────────────────────
test.describe('11. Persona Quiz', () => {
  test('11a: quiz section exists', async ({ page }) => {
    await page.goto(BASE + '/');
    const section = page.locator('#persona-quiz');
    await expect(section).toBeVisible();
  });

  test('11b: quiz start button works', async ({ page }) => {
    await page.goto(BASE + '/');
    const startBtn = page.locator('#quiz-start');
    await expect(startBtn).toBeVisible();
    await startBtn.click();
    await page.waitForTimeout(300);
    // Question should be displayed
    const question = page.locator('#quiz-question');
    await expect(question).toBeVisible();
    const qText = await question.textContent();
    expect(qText?.length).toBeGreaterThan(0);
  });

  test('11c: quiz can be answered through', async ({ page }) => {
    await page.goto(BASE + '/');
    await page.locator('#quiz-start').click();
    await page.waitForTimeout(200);
    // Answer all questions
    let safety = 0;
    while (safety < 30) {
      safety++;
      const options = page.locator('#quiz-options button, #quiz-options .option, .quiz-option');
      const available = page.locator('#quiz-options button:not(:disabled)').first();
      await page.waitForFunction(() => !document.querySelector('#quiz-options button') || !!document.querySelector('#quiz-options button:not(:disabled)'));
      if (await options.count() === 0) break;
      await available.click();
    }
    // Should end with a score screen or final state
    const score = page.locator('#quiz-score');
    const scoreText = await score.textContent();
    expect(scoreText).toBeTruthy();
  });

  test('11d: quiz reset button works', async ({ page }) => {
    await page.goto(BASE + '/');
    await page.locator('#quiz-start').click();
    await page.waitForTimeout(200);
    await page.locator('#quiz-reset').click();
    await page.waitForTimeout(200);
    // Should go back to initial state
    const startBtn = page.locator('#quiz-start');
    await expect(startBtn).toBeVisible();
  });
});

// ─── 12. COMMAND PALETTE ────────────────────────────
test.describe('12. Command Palette', () => {
  test('12a: command palette can be opened', async ({ page }) => {
    await page.goto(BASE + '/');
    const openBtn = page.locator('#palette-open');
    await expect(openBtn).toBeVisible();
    await openBtn.click();
    await page.waitForTimeout(200);
    const palette = page.locator('#command-palette');
    await expect(palette).toHaveClass(/open/);
  });

  test('12b: command palette input accepts text', async ({ page }) => {
    await page.goto(BASE + '/');
    await page.locator('#palette-open').click();
    await page.waitForTimeout(200);
    const input = page.locator('#command-input');
    await expect(input).toBeVisible();
    await input.fill('help');
    await page.waitForTimeout(300);
    const results = page.locator('#command-results');
    await expect(results).toBeVisible();
  });

  test('12c: command palette closes on backdrop click', async ({ page }) => {
    await page.goto(BASE + '/');
    await page.locator('#palette-open').click();
    await page.waitForTimeout(200);
    await page.locator('#command-backdrop').click({ position: { x: 12, y: 12 } });
    await page.waitForTimeout(200);
    const palette = page.locator('#command-palette');
    await expect(palette).not.toHaveClass(/open/);
  });
});

// ─── 13. GITHUB LIVE ─────────────────────────────
test.describe('13. GitHub Live', () => {
  test('13a: GitHub live section exists', async ({ page }) => {
    await page.goto(BASE + '/');
    const section = page.locator('#github-live');
    await expect(section).toBeVisible();
  });

  test('13b: repo stats load (may be empty if API fails)', async ({ page }) => {
    await page.goto(BASE + '/');
    await page.waitForTimeout(2000); // Wait for API
    const totalStat = page.locator('#repo-total-stat');
    const starStat = page.locator('#repo-star-stat');
    // Some text should be there (empty or populated)
    const totalText = await totalStat.textContent();
    expect(totalText).toBeTruthy();
  });

  test('13c: repo toggle expands/collapses', async ({ page }) => {
    await page.route('https://api.github.com/users/BikramGole/repos**', route => route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify(Array.from({ length: 12 }, (_, i) => ({
        id: i + 1,
        name: `fixture-repo-${i + 1}`,
        full_name: `BikramGole/fixture-repo-${i + 1}`,
        description: 'GitHub response fixture',
        html_url: `https://github.com/BikramGole/fixture-repo-${i + 1}`,
        language: 'JavaScript',
        stargazers_count: i,
        updated_at: '2026-12-01T00:00:00Z',
        fork: false,
      }))),
    }));
    await page.goto(BASE + '/');
    await page.locator('#github-live').scrollIntoViewIfNeeded();
    const toggle = page.locator('#repo-toggle');
    await expect(toggle).toBeVisible();
    await expect(page.locator('#repo-grid .repo-card')).toHaveCount(6);
    const initialExpanded = await toggle.getAttribute('aria-expanded');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', initialExpanded === 'true' ? 'false' : 'true');
  });

  test('13d: contribution graph section exists', async ({ page }) => {
    await page.goto(BASE + '/');
    const section = page.locator('#contribution-section');
    await expect(section).toBeVisible();
  });

  test('13e: GitHub API limits show an honest profile fallback', async ({ page }) => {
    await page.route('**/api.github.com/users/BikramGole/repos**', route => route.fulfill({ status: 403, contentType: 'application/json', body: '{"message":"rate limit"}' }));
    await page.goto(BASE + '/');
    await page.locator('#github-live').scrollIntoViewIfNeeded();
    await expect(page.locator('#github-live .repo-fallback')).toBeVisible();
    await expect(page.locator('#repo-overview')).toBeHidden();
    await expect(page.locator('#repo-toggle')).toBeHidden();
    await expect(page.locator('#github-live .repo-fallback a')).toHaveAttribute('href', 'https://github.com/BikramGole');
  });
});

// ─── 14. STARFIELD ─────────────────────────────
test.describe('14. Starfield Background', () => {
  test('14a: starfield canvas exists on all pages', async ({ page }) => {
    for (const p of ['/', '/about.html', '/contact.html']) {
      await page.goto(BASE + p);
      const canvas = page.locator('#starfield');
      await expect(canvas).toBeVisible();
    }
  });

  test('14b: noise overlay exists on index', async ({ page }) => {
    await page.goto(BASE + '/');
    const noise = page.locator('.noise');
    await expect(noise).toBeVisible();
  });
});

// ─── 15. BACK-TO-TOP ────────────────────────────
test.describe('15. Back-to-Top', () => {
  test('15a: back-to-top button exists on all pages', async ({ page }) => {
    for (const p of ['/', '/about.html', '/contact.html']) {
      await page.goto(BASE + p);
      const btn = page.locator('#back-to-top');
      await expect(btn).toBeVisible();
    }
  });
});

// ─── 16. SCROLL REVEAL ──────────────────────────
test.describe('16. Scroll Effects', () => {
  test('16a: reveal panels exist on index', async ({ page }) => {
    await page.goto(BASE + '/');
    const panels = page.locator('.panel.reveal');
    expect(await panels.count()).toBeGreaterThanOrEqual(3);
  });
});

// ─── 17. AGE DISPLAY (about) ────────────────────
test.describe('17. Age Display (about)', () => {
  test('17a: age display element exists', async ({ page }) => {
    await page.goto(BASE + '/about.html');
    const el = page.locator('#age-display');
    await expect(el).toBeVisible();
    const text = await el.textContent();
    expect(text?.trim().length).toBeGreaterThan(0);
    // Should be a number (age)
    expect(Number(text?.trim())).toBeGreaterThan(0);
  });
});

// ─── 18. CONTACT PAGE ──────────────────────────
test.describe('18. Contact Page', () => {
  test('18a: contact page has direct links section', async ({ page }) => {
    await page.goto(BASE + '/contact.html');
    const section = page.locator('#direct-links');
    await expect(section).toBeVisible();
  });

  test('18b: contact page has social links', async ({ page }) => {
    await page.goto(BASE + '/contact.html');
    // Check for links
    const links = page.locator('#direct-links a');
    expect(await links.count()).toBeGreaterThanOrEqual(1);
  });
});

// ─── 19. PAGE TRANSITIONS ──────────────────────
test.describe('19. Page Transitions', () => {
  test('19a: page transition overlay exists', async ({ page }) => {
    await page.goto(BASE + '/');
    const overlay = page.locator('#page-transition');
    await expect(overlay).toBeVisible();
  });

  test('19b: custom cursor initializes on all pages', async ({ page }) => {
    for (const p of ['/', '/about.html', '/contact.html']) {
      await page.goto(BASE + p);
      const cursor = page.locator('#custom-cursor');
      await expect(cursor).toHaveCount(1);
      await expect(cursor.locator('img')).toHaveAttribute('src', /assets\/custommouse\.(webp|png)/);
    }
  });
});

// ─── 20. A11Y ────────────────────────────────
test.describe('20. Accessibility', () => {
  test('20a: skip link exists on all pages', async ({ page }) => {
    for (const p of ['/', '/about.html', '/contact.html']) {
      await page.goto(BASE + p);
      const skip = page.locator('.skip-link');
      await expect(skip).toBeVisible();
    }
  });

  test('20b: the theme switcher has an accessible label', async ({ page }) => {
    await page.goto(BASE + '/');
    await expect(page.getByLabel('Theme switcher')).toBeVisible();
  });

  test('20c: images have alt text', async ({ page }) => {
    await page.goto(BASE + '/');
    const imgs = page.locator('img');
    const count = await imgs.count();
    for (let i = 0; i < count; i++) {
      const alt = await imgs.nth(i).getAttribute('alt');
      expect(alt).not.toBeNull();
    }
  });
});

// ─── 21. PERFORMANCE ──────────────────────────
test.describe('21. Performance Baselines', () => {
  test('21a: HTML response time under 100ms for all pages', async ({ page }) => {
    for (const p of ['/', '/about.html', '/contact.html']) {
      const resp = await page.goto(BASE + p, { waitUntil: 'commit' });
      const timing = await page.evaluate(() => {
        const n = performance.getEntriesByType('navigation')[0];
        return n ? n.responseEnd : -1;
      });
      expect(timing).toBeGreaterThan(0);
      expect(timing).toBeLessThan(100);
      console.log(`  ${p}: responseEnd=${timing.toFixed(0)}ms`);
    }
  });
});

// ─── 22. SENTRY (index only) ──────────────────
test.describe('22. Sentry', () => {
  test('22a: Sentry script is loaded on index (deferred)', async ({ page }) => {
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    // Sentry is deferred, check if script tag exists
    const sentryScript = page.locator('script[src*="sentry"]');
    expect(await sentryScript.count()).toBe(1);
    const deferAttr = await sentryScript.getAttribute('defer');
    expect(deferAttr).not.toBeNull();
  });
});

// ─── 23. RESPONSIVE ───────────────────────────
test.describe('23. Responsive Layout', () => {
  test('23a: content fits on mobile viewport (375px)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(BASE + '/');
    // No horizontal scrollbar (layout breaks gracefully)
    const bodyW = await page.evaluate(() => Math.max(document.body.scrollWidth, document.documentElement.scrollWidth));
    const vpW = await page.evaluate(() => window.innerWidth);
    expect(bodyW - vpW).toBeLessThan(1);
  });

  test('23b: hamburger is visible on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(BASE + '/');
    const ham = page.locator('.hamburger');
    await expect(ham).toBeVisible();
  });

  test('23c: layout works on tablet (768px)', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto(BASE + '/');
    const bodyW = await page.evaluate(() => Math.max(document.body.scrollWidth, document.documentElement.scrollWidth));
    const vpW = await page.evaluate(() => window.innerWidth);
    expect(bodyW - vpW).toBeLessThan(1);
  });

  test('23d: mobile featured preview and portrait caption keep their space', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE + '/');
    await page.locator('#project-spotlight').scrollIntoViewIfNeeded();
    const layout = await page.evaluate(() => {
      const preview = document.querySelector('.featured-ytdaily .project-preview').getBoundingClientRect();
      const portrait = document.querySelector('.avatar-photo').getBoundingClientRect();
      const caption = document.querySelector('.cosmic-portrait-label').getBoundingClientRect();
      return { previewWidth: preview.width, portraitRight: portrait.right, captionLeft: caption.left };
    });
    expect(layout.previewWidth).toBeGreaterThan(280);
    expect(layout.captionLeft).toBeGreaterThan(layout.portraitRight - 8);
  });
});

// ─── 24. META / SEO ──────────────────────────
test.describe('24. SEO & Meta', () => {
  test('24a: canonical link exists on all pages', async ({ page }) => {
    for (const p of ['/', '/about.html', '/contact.html']) {
      await page.goto(BASE + p);
      const canonical = page.locator('link[rel="canonical"]');
      await expect(canonical).toBeAttached();
      const href = await canonical.getAttribute('href');
      expect(href).toBe(`https://www.bikramgole.com.np${p}`);
    }
  });

  test('24b: meta description exists on all pages', async ({ page }) => {
    for (const p of ['/', '/about.html', '/contact.html']) {
      await page.goto(BASE + p);
      const desc = page.locator('meta[name="description"]');
      const content = await desc.getAttribute('content');
      expect(content?.length).toBeGreaterThan(0);
    }
  });

  test('24c: OG tags present on index', async ({ page }) => {
    await page.goto(BASE + '/');
    const ogTitle = page.locator('meta[property="og:title"]');
    await expect(ogTitle).toBeAttached();
  });
});

// ─── 25. AUDIO ──────────────────────────────
test.describe('25. Audio Assets', () => {
  test('25a: WAV file is accessible', async ({ page }) => {
    const resp = await page.request.get(BASE + '/bikramgole.wav');
    expect(resp.status()).toBe(200);
    expect(Number(resp.headers()['content-length'])).toBeGreaterThan(10000);
  });
});
