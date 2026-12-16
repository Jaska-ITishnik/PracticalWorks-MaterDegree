# InfoLab

Frontend-only interactive laboratory for the seven practical works in `practical_tasks.pdf`, in Uzbek Latin (default), English and Russian. React + TypeScript + Vite with hash routing. Every lab page follows the same lesson order: big idea (plain words, picture, key formula) → guided experiment → results → why it works, with exact rules and PDF corrections in a collapsible section. All calculations run in the browser from pure, tested modules in `src/algorithms/`.

## Local development
Use Node.js 24 LTS (22.12+ is the minimum for Vitest 5 and jsdom 31) and npm. With nvm: `nvm install 24`.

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

Translations are bundled in src/locales.ts and src/locales.extra.ts (lab motivation cards and step-by-step calculation panels, merged into the same dictionaries); src/i18n.ts provides typed keys, interpolation validation and safe storage. Add every key to all three dictionaries. The UZ/EN/RU switch does not remount the app; simulator inputs survive route and language changes in memory until reload. Only the locale is stored, under infolab.locale. Unsupported or blocked storage falls back to uz. No runtime translation/font API or backend.

## Static hosting
Vite uses relative base `./`, so the built assets work at root and repository paths. Hash routes stay after # and do not require server rewrites. Import assets through Vite; any future public assets must use import.meta.env.BASE_URL. Never hardcode root /assets paths.

GitHub Pages (not configured): build static output and upload dist through a separate workflow if ever needed. For an explicit repository build use `npm run build -- --base=/repository/` or `npx vite build --base=/repository/`; the verification script uses /PracticalWorks/ and dist-subpath. Repository prefixes must not be repeated inside hash routes.

See docs/PROJECT_PLAN.md for agreed milestones/status and docs/source-notes.md for PDF traceability and corrections.

## Laboratories
| # | Route | What students do |
|---|---|---|
| 1 | `#/labs/adc` | Four guided stages (signal → sampling → quantization → binary code) on a ±5 V converter; sample inspector, bit-depth comparison, separate PDF hand-rounding example. |
| 2 | `#/labs/information` | Edit probability distributions (entropy in bits) and paired observations (mutual information with joint/marginal tables; PDF nats value explained). |
| 3 | `#/labs/shannon-fano` | Follow each balanced split, build the prefix tree, compare average length with entropy, decode a bit stream. |
| 4 | `#/labs/huffman` | Merge the two lightest nodes step by step, read the final codes, decode, compare with Shannon–Fano, see payload vs. total stored size (IHLB teaching format). |
| 5 | `#/labs/hamming` | Place and compute parity bits (coverage matrix), flip bits by clicking, read the syndrome, see single-error correction and honest two-error failure; UTF-8 text mode with one error per block. |
| 6 | `#/labs/automata` | Run three DFAs (ends with 1, even number of 1s, starts with 1) symbol by symbol on a tape and state diagram; compare starts-with vs ends-with. |
| 7 | `#/labs/gray` | Build reflected Gray codes order by order, compare bit changes with ordinary binary, convert binary ↔ Gray with XOR ladders (PDF: G(4) = 6). |

Simulator inputs, steps and selections live in memory above the routes, so they survive language and page changes until reload. Input limits and conventions (tie-breaking, padding, units) are listed in `docs/PROJECT_PLAN.md`; PDF page references and corrections in `docs/source-notes.md`.

Project layout: `src/algorithms/` pure calculations · `src/labs/` simulators · `src/components/` shell and shared LabKit (stepper, metrics, callouts, details) · `src/locales.ts` + `src/locales.extra.ts` all translations · `tests/` algorithm, UI and translation tests · `scripts/locale-keys.py` adds or removes a translation key in all three languages at once (it edits `src/locales.ts` only; edit `src/locales.extra.ts` by hand).

## Live site and deployment
https://infolab-practical-labs.netlify.app (Netlify site ID `b037d7b0-3073-401b-b17b-912635f4fe76`).

Deployment is automatic: every push to `master` runs `.github/workflows/deploy.yml` on GitHub Actions. It installs with `npm ci` on Node 24, runs the type check, all tests and the translation check, builds `dist`, and only then publishes it to Netlify production with a pinned `netlify-cli@27.20.1`. If any check fails, nothing is deployed and the live site keeps the previous version. Progress is visible in the repository's **Actions** tab; the workflow can also be started manually there (*Run workflow*).

One-time setup: the repository needs the secret `NETLIFY_AUTH_TOKEN` (a Netlify personal access token from *User settings → Applications → Personal access tokens*), e.g. `gh secret set NETLIFY_AUTH_TOKEN`. The Netlify site itself is not linked to the repository, so Netlify does not build on its own; only the workflow deploys. Local `.netlify/` link state is ignored by Git.
