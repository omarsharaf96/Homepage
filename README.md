# Homepage

Static portfolio hosted by Cloudflare Workers. The production site has no JavaScript build or runtime dependencies. `index.html` contains the portfolio; `app.js` enhances navigation, animation, and email drafting.

## Preview and check locally

- Serve the repository with `python3 -m http.server 8000`, then open <http://localhost:8000/>.
- For the browser smoke tests, run `cd scripts`, `npm ci`, `npx playwright install chromium`, and `npm test`. The test runner starts its own local server.
- The local Python server uses `/resume.html`; Cloudflare serves the same page at `/resume` in production.

## Résumé

Edit `resume.json` and run `python3 scripts/build_resume.py` to regenerate the HTML and downloadable PDF. Set `CHROME` to a Chrome or Chromium executable if it isn't on your path. Use `--no-pdf` when only regenerating the HTML.
