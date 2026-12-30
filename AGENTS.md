# BikramGole.github.io — Project Wiki

## Stack
- **Frontend:** Vanilla HTML, CSS, and JavaScript
- **Deployment:** GitHub Pages
- **Error tracking:** Sentry CDN
- **Testing:** Playwright end-to-end tests

## Visual identity
- Cosmic Drift is the one permanent design across the site.
- Do not add theme selectors, alternate modes, theme URL parameters, or theme persistence.
- Use the shared deep navy, near-black, soft violet, restrained cyan, and readable white palette.
- Let each section use a layout suited to its content while keeping the shared type and color system.

## Structure
- `index.html` — main landing page
- `about.html` — profile, interests, philosophy, and FAQs
- `contact.html` — contact details and social links
- `lab.html` — Culture + Brain Fuel archive, terminal, and persona quiz
- `css/styles.css` — responsive site-wide design system
- `js/script.js` — site interactions, terminal, quiz, GitHub integration, and music player
- `js/culture.js` — Culture + Brain Fuel library and its interactive tools
- `js/knowledge.js` — shared AI Constellation relationship data
- `js/constellation.js` — constellation map, YouTube Radar, and toolkit interactions
- `assets/media/` — bundled media cover artwork
- `assets/projects/` — selected project preview screenshots
- `assets/logos/` — project logos
- `assets/music/` — bundled tracks and cover artwork
- `assets/audio/` — pronunciation audio
- `assets/images/` — supporting site imagery
- `assets/portraits/` — Multiverse portraits
- `assets/cursor/` — custom cursor artwork
- `tests/` — Playwright end-to-end tests
- `playwright.config.mjs` — browser and local server configuration

## Performance and behavior
- Local fonts are preloaded and served from `assets/fonts/`.
- Site scripts are deferred.
- Culture and project artwork is bundled locally for reliable display.
- The starfield respects reduced-motion preferences.
- Preserve actual project information, profile details, social links, and existing interactive features when editing.
- Public pages show only the city-level location “Kathmandu, Nepal”. Do not publish a neighbourhood, school, grade, age, or birth date.

## Workflows
- `.github/workflows/opencode-autofix.yml` — auto-fix Sentry errors
- `.github/workflows/sentry-event-checker.yml` — polls the Sentry API
