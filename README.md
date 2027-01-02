# Bikram Gole — Cosmic Drift

A responsive personal website for Bikram Gole, also known as Aura Farmer. The site uses one permanent visual identity: Cosmic Drift, a deep-space editorial design with restrained cyan and violet accents.

## Pages and features

- `index.html` — selected work, About orbit, AI Constellation, GitHub profile, contact close
- `about.html` — personal profile, interests, philosophy, and FAQs
- `contact.html` — email and social contact links
- `lab.html` — Culture + Brain Fuel archive, terminal, and persona quiz
- `css/styles.css` — shared Cosmic Drift design system and responsive layouts
- `js/script.js` — navigation, terminal, quiz, GitHub data, music, and other interactions
- `js/culture.js` — media archive, filters, details, favorites, notes, and custom entries
- `js/knowledge.js` — shared AI Constellation relationship data
- `js/constellation.js` — constellation map, YouTube Radar, and toolkit interactions
- `assets/media/` — bundled book, movie, game, and anime cover artwork
- `assets/projects/` — project preview screenshots
- `assets/logos/` — project logos
- `assets/music/` — bundled tracks and cover artwork
- `assets/audio/` — pronunciation audio
- `assets/images/` — supporting site imagery
- `assets/portraits/` — Multiverse portraits
- `assets/cursor/` — custom cursor artwork
- `assets/fonts/`, `assets/constellation/`, `assets/tech/` — fonts and supporting artwork
- `tests/` — Playwright end-to-end coverage

There are no theme controls, alternate visual modes, theme URL parameters, or theme persistence.

## Run locally

```sh
python3 -m http.server 4173
```

Then open `http://127.0.0.1:4173/`.

## Browser tests

```sh
npm run test:e2e
```

The Playwright suite uses the installed Chromium executable and checks responsive widths from 277px through 1920px along with the site's primary interactions.

## Hosting

The site is static HTML, CSS, and JavaScript, hosted with GitHub Pages. `.nojekyll` is included. Sentry is initialized from its deferred CDN bundle when available.

---

## Star History

<a href="https://www.star-history.com/?repos=BikramGole%2FBikram&type=date&legend=top-left">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=BikramGole/Bikram&type=date&theme=dark&legend=top-left" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=BikramGole/Bikram&type=date&legend=top-left" />
   <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=BikramGole/Bikram&type=date&legend=top-left" />
 </picture>
</a>
