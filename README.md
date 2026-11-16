# InfoLab

Frontend-only educational laboratory in Uzbek Latin, English and Russian. React + TypeScript + Vite with hash routing. Foundation milestone only: home, seven introductions, responsive navigation, safe language persistence and in-memory per-lab notes. Simulators are explicitly under development; the old algorithm draft is not integrated or verified.

## Local development
Use a current supported Node.js LTS release and npm.

```sh
npm ci
npm run dev
```

## Verification
```sh
npm run typecheck
npm run check:translations
npm test
npm run build
npm run build:subpath
```

Translations are bundled in src/locales.ts; src/i18n.ts provides typed keys, interpolation validation and safe storage. Add every key to all three dictionaries. The language switch does not remount the app. Notes survive route and language changes in memory; reload clears notes. Only the locale is stored, under infolab.locale. Unsupported or blocked storage falls back to uz. No runtime translation/font API or backend.

## Static hosting
Vite uses relative base `./`, so the built assets work at root and repository paths. Hash routes stay after # and do not require server rewrites. Import assets through Vite; any future public assets must use import.meta.env.BASE_URL. Never hardcode root /assets paths.

Netlify: npm run build; publish dist (netlify.toml included).
GitHub Pages: build static output and upload dist through a manually configured workflow when publication is authorized. For an explicit repository build use `npm run build -- --base=/repository/` or `npx vite build --base=/repository/`; the verification script uses /PracticalWorks/ and dist-subpath. Repository prefixes must not be repeated inside hash routes. This milestone does not publish or create remotes.

See docs/PROJECT_PLAN.md for agreed milestones/status and docs/source-notes.md for PDF traceability and corrections. Existing algorithm code requires audit and tests before any simulation milestone can be accepted.

## Verified foundation status
Typecheck, 11 tests, translation checks and root/subpath builds pass. npm audit reports zero vulnerabilities. Browser tab creation failed in the available Chrome automation connection, so desktop/mobile visual verification remains pending. Responsive CSS and mobile-navigation DOM behavior are implemented but visual rendering is not claimed verified.
