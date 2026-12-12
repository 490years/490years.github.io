# 490years.com: reviewer report (Phase 3, first pass)

Date: 2026-12-12. Branch `latest_branch`, uncommitted working tree. Reviewer is read-only on the app. Everything here was checked against a fresh `npm run build`.

## Pass 4: final pass after the font pipeline and performance work (2026-12-12)

All checks ran on a fresh build (`rm -rf out .next && npm run build`).
- **Prebuild** subset 5 faces, 17 to 35 KB each.
- **Postbuild:**
  - The CSP step hashed `index.html` (76), `404.html` (14) and `_not-found.html` (14).
  - `check-font-coverage` passed for all 5 faces (137 characters).
  - The renamed faces keep their copyright and licence records.
- **Fidelity:** zero diffs.
- **Typecheck:** passes.

Changed since pass 3:
- `app/design.css`
- `app/layout.tsx`
- `package.json`
- three new build scripts
- the OFL texts in `public/fonts/`
- generated `app/fonts/*.woff2`, which is gitignored

No client component changed.

### Security

**The three new scripts, read by hand:** `font-subset.mjs`, `font-names.mjs` and `check-font-coverage.mjs`.
- **File paths.** Every input and output is a constant path under the repo root:
  - Inputs: `fonts/`, `legacy/index.html`, `content/`, `components/`, `app/` and `out/`.
  - Outputs: `app/fonts/` only.

  Nothing comes from argv, the environment or the network. `walk()` does not follow symlinked directories.
- **No network, no `eval`, no child processes.** The only dynamic `import()` loads `harfbuzzjs`, resolved from `subset-font`'s own dependency path.
- **Parsing binary input.** The sfnt name-table reader and writer in `font-names.mjs` has no explicit bounds checks.
  - A corrupt font makes a Node `Buffer` read throw a `RangeError` and fail the build. The exception is `subarray`, which clamps silently, so a truncated name string would be read short.
  - The writer uses 16-bit offsets, so a name table over 64 KB throws.
  - Its only inputs are HarfBuzz output from the committed upstream TTFs, and the upstream TTFs themselves. That is trusted, local and deterministic, so this is **not a vulnerability**.
  - Info: if the fonts ever come from somewhere else, add a length check against the table and the buffer.
- **The regexes** run over committed source only. There is no ReDoS exposure.

**Dependencies:**
- `npm audit --omit=dev`: **0 vulnerabilities**.
- `npm audit`: the same 4 dev-only moderates as pass 1 (cheerio → css-select → css-what). Do not run `audit fix --force`, which downgrades cheerio to 0.22.
- `subset-font` 2.10.0 brings in `harfbuzzjs` 1.6.4, `fontverter` 2.1.0, `wawoff2` 2.0.1 and `woff2sfnt-sfnt2woff` 1.0.0.
  - All come from registry.npmjs.org with integrity hashes, and **none has an install script**.
  - They run in the workflow's `build` job, which only has `contents: read`. `id-token: write` stays on the `deploy` job alone.

**CSP and fonts at runtime:**
- `/` and `/does-not-exist`: **0 `securitypolicyviolation` events**, including after a full scroll on `/`.
- **Every request is same-origin.** Five font files load from `/_next/static/media/`: Fraunces normal and italic, Article Serif normal and italic, Article Sans. None fails to load.
- The h1 renders in `fraunces` and the body in `articleSerif`.
- The OFL texts are served at `/fonts/OFL-*.txt`.

**New Claude Security scan: not needed.**
- No runtime or client JS changed. The only shipped changes are CSS, font files and `localFont` configuration in `layout.tsx`, all under the same hash-based CSP.
- The new code is three build-time scripts. They read only committed files, make no network calls and execute nothing. They have been reviewed by hand in full (471 lines).
- The new dependency tree has no install scripts and runs in a job without deploy permissions.
- A scan would cover exactly what was just read, with no new attack surface for it to find.

### Lighthouse: same setup as pass 2

Lighthouse 12, headless shell, gzip, default settings (no forced reduced motion). 3 runs each:

| Median of 3 | Mobile | Desktop |
|---|---|---|
| Performance | **92** (92 / 92 / 92), was 81 | **100** (100 / 100 / 100) |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| FCP | 1.21 s (was 2.71 s) | 0.29 s |
| LCP | 3.29 s (was 4.06 s) | 0.65 s |
| TBT | 84 ms (was 156 ms) | 0 ms |
| CLS | 0 | 0 |

- The mobile LCP element is now the first `#intro` paragraph (render delay 2.84 s).
- Fonts: 5 files, 143 KB (were 7 to 8 files, about 250 to 290 KB).
- The DOM still has 1,395 elements. `content-visibility` cuts the layout work, not the node count.
- Reports: `review/perf/p4-lh-mobile-median.json` and `p4-lh-desktop-median.json`.

### UX re-checks

| Check | Result |
|---|---|
| axe, 5 states (desktop light, desktop dark, mobile drawer closed, mobile drawer open, lightbox open) | **0 violations in all 5** |
| Drawer, real keyboard at 375 | Enter opens it with focus on Close, and the page behind is inert (`reading-progress`, hero, `.layout`, back-to-top). 25 Tab presses all stayed inside the dialog: one full cycle of 17 stops (13 links, Close and 3 theme buttons, every focusable in it) and then around again. Shift+Tab stays inside. Esc closes it, focus returns to `#menuToggle`, and the dialog is inert again. No CSP violations. |
| Lightbox, keyboard | 38 "Enlarge image" buttons, 44×44 px. Space opens the dialog: the image loads, the credit is shown, and focus is on Close. Esc closes it and focus returns to the button. |
| Deep links: `#intro`, `#evidence`, `#limmu`, `#conclusion`, `#reference` at 360, 375, 412, 768 and 1280 (25 cold loads) | **All 25 land 24 px from the top.** No CSP violations. The `content-visibility` placeholders hold the target in place. |
| Timeline at 360, 375, 412, 768 and 1280 | **One row** of 5 points everywhere. No text boxes overlap, nothing leaves the viewport, and `scrollWidth` equals `clientWidth` (no horizontal scroll). Screenshots: `review/p4-timeline-360.png` and `p4-timeline-768.png`. At 360 the labels are tight but legible. |
| Reduced motion | `is-ready` at load. Eyebrow opacity is 1. h1 and dot transitions are 0 s, and `scroll-behavior` is `auto`. |
| 375 px overflow | None. |
| Third-party requests | None. Every request is to the page's own origin, on `/` and on the 404 page. |

**CLS on cold loads.** Unthrottled, CLS is 0 everywhere, and Lighthouse mobile (412 px) reports 0. Under slow 4G with 4× CPU it is not 0 at narrow widths:

| | top | #intro | #key-points | #evidence | #limmu | #conclusion | #reference |
|---|---|---|---|---|---|---|---|
| 360 | 0.057 | 0.057 | 0.097 | 0.096 | 0.039 | 0.057 | 0 |
| 375 | 0.003 | 0.003 | 0.044 | 0.084 | 0.088 | 0 | 0 |

This matches the backend's 0.035 to 0.085. **Every value is under 0.1, the "good" threshold, so it does not block.** There are two sources:
1. **Hero h1 line count with the fallback font vs Fraunces (360 only, about 0.055).** At 360 the h1 is 2 lines in "Fraunces Fallback" and 3 in Fraunces, so the hero grows from 484 to 536 px when the font arrives and pushes everything down. The same mismatch shows in the eyebrow at 320 and 340, in the other direction. Fix (backend): tune the Fraunces fallback metrics (`size-adjust` and `ascent-override` in `adjustFontFallback`, or a hand-written `@font-face` fallback) so the line breaks match. Or give the hero h1 a `min-height` of 3 lines below about 370 px.
2. **`content-visibility` placeholders that don't match the real height** (#key-points and #evidence, about 0.04 each). A section's real height at that width differs from its `--section-h`. Optional: measure `--section-h` per breakpoint, or accept it.

Logged as **P4-1 (low, non-blocking)**.

### Pass 4 findings

| ID | Sev | Where | What | Owner |
|---|---|---|---|---|
| P4-1 | low | `app/layout.tsx` (Fraunces fallback), `app/design.css` (`--section-h`) | Throttled cold-load CLS of 0.04 to 0.097 at 360 and 375. Causes and fixes are above. Under 0.1. | backend |
| P4-2 | info | `scripts/font-names.mjs:41-62` | The binary parser has no explicit bounds checks. It is safe with today's trusted inputs. Add checks if the font sources change. | backend |
| P4-3 | low | `app/design.css:1201-1208` (footer), `#credits` | After the footer move, there are ~126 px above the footer line and ~27 px below it, so the line reads as part of Credits. Balance the spacing (see "Footer move"). | designer |
| S-8 | info | `app/layout.tsx` JSON-LD | Still open and optional: escape `<` in the JSON-LD. | backend |

### Footer move (late Pass 4 change, `app/page.tsx`)

The orchestrator moved `<Footer />` to sit directly after `<Article />` and before `<CreditsSection />`. The legal notices stay last.

**Rebuild:** a fresh `rm -rf out .next && npm run build` after the change.
- Fidelity: **zero diffs**. Typecheck passes.
- CSP hashes: `index.html` 77, up from 76 because the RSC payload moved. The 404 and `_not-found` pages are unchanged at 14.
- axe in the same 5 states: **0 violations**.
- Footer screenshots: 0 CSP violations.

DOM order in `<main>`, verified: `section#reference` → `footer` → `section#credits` → `section.legal-notices`. Screenshots run from the end of Reference Material, through the footer line, to the Credits heading:
- `review/p4-footer-412-light.png`
- `review/p4-footer-412-dark.png`
- `review/p4-footer-1280-light.png`
- `review/p4-footer-1280-dark.png`

The line is centred and muted, and reads well in both themes.

**Spacing is lopsided (P4-3, low, designer).** The same in both themes:

| | 412 | 1280 |
|---|---|---|
| Last Reference row → footer rule | 127 px | 126 px |
| Footer text → top of the Credits `h2` box | 27 px | 27 px |

The ~126 px gap above is the section's bottom margin plus the footer's 2.6rem top padding. Below, there is only the footer's 1.5rem bottom padding, and `#credits` has no top margin or padding.

The Credits accent bar sits about 30 to 40 px under the footer text. The line visually attaches to Credits instead of closing the article. Credits starts with less breathing room than every other section boundary.

Suggested fix (CSS only, `app/design.css:1201-1208`):
- Give `main > footer` a bottom margin equal to the normal section gap (`margin-bottom: var(--space-8)`).
- Or balance the padding, e.g. `padding: 2.6rem 1rem 2.6rem`, plus a top margin on `#credits`.

The aim is for the footer line to sit about midway between the two sections. Cosmetic, not blocking.

### Verdict: **SHIP** ✅

There are no blocking issues.
- **Security:** 0 scan findings, the CSP is enforced with no violations, every request is same-origin, production dependencies are clean, and the workflow is least-privilege.
- **Content:** fidelity reports zero diffs.
- **Accessibility:** axe is clean in all 5 states, and the keyboard paths for the drawer and lightbox work.
- **Lighthouse:** mobile 92 / 100 / 100 / 100 and desktop 100 / 100 / 100 / 100.

The footer move builds cleanly, keeps fidelity at zero diffs and keeps axe clean. P4-3 is a two-line CSS fix: worth doing before launch if the designer is still available, harmless if not. P4-1 and P4-2 can follow after launch. Mobile Performance is 92, short of the 95 target. Under simulated slow 4G that is about the ceiling for a 57-minute single page, and it is 20 points above the original.

Not covered, as in earlier passes: Safari/WebKit, Firefox, real phones, screen readers and the live GitHub Pages deploy. **Smoke-test the live URL after deploy:** the CSP meta tag is present, fonts load, `/#limmu` lands correctly, and the 404 page is served.

---

## Pass 3: final verify (2026-12-12)

Pass 3 ran on a fresh build (`rm -rf out .next`, then `npm run build`). The CSP step hashed all three HTML files: `index.html` (76), `404.html` (14) and `_not-found.html` (14). Fidelity reports **zero diffs**, and typecheck passes. Since pass 2, only `app/design.css`, `app/not-found.tsx` and `components/MobileNav.tsx` changed, and none of them adds client JS logic. So, as agreed, the security scan and Lighthouse were **not** re-run.

| ID | Status | How it was verified |
|---|---|---|
| N-1 dialog role | ✅ fixed | `role="dialog"`, `aria-modal="true"` and `aria-label="Contents"` are now on an outer `<div>` (inert while closed). Inside it is `<nav aria-label="Mobile table of contents">`. The two nav landmarks have distinct names. **axe shows 0 violations in every state:** desktop light, desktop dark, mobile with the drawer closed, **mobile with the drawer open**, and the lightbox. Reduced motion still passes, and 375 px has no overflow. |
| Q-2 drawer, real keyboard | ✅ still passes | At 375 px, focus moved to the toggle, then Enter opened the drawer with focus on Close. 24 real Tab presses all stayed inside the dialog and wrapped back to Close once. Shift+Tab ×3 stayed inside. Esc closed the drawer, returned focus to `#menuToggle` and made the dialog inert again. |
| Q-7 404 page | ✅ fixed | `/does-not-exist` is served with status 404 and shows the styled `not-found` page. Title is "Page not found", the h1 uses Fraunces, `meta robots=noindex` is set, and "Back to the article" links to `/` with a 44 px target. Head order is charset, then CSP, then referrer. **No CSP violations, and no requests to any other origin.** |
| Q-8 deep links | ✅ fixed | `main [id] { scroll-margin-top: 1.5rem }`. A cold load of `/#intro`, `#evidence`, `#limmu`, `#conclusion` and `#reference` lands the target **24 px from the top** on desktop (1280) and mobile (375). `#limmu` on mobile is at 23 px. No CSP violations. |

Note on the axe runs: the harness injects axe-core as an inline script, the page's CSP blocks it (correctly), and the harness falls back to a DevTools evaluate. Those blocked injections are the only CSP messages logged. A plain page load logs none.

**Still open:** S-8 (optional JSON-LD `<` escaping), plus the Q-5 decision on the mobile Performance target (81 now, against a target of 95; see pass 2). S-7 and S-9 are accepted.

---

## Pass 2: re-verification after fixes (2026-12-12)

Pass 2 was run against a fresh build of the fixed tree. `rm -rf out .next`, then `npm run build`, which now runs the `postbuild` CSP step. `npm run typecheck` passes. `npm run check:fidelity` reports **zero diffs**. `npm audit --omit=dev` finds 0 vulnerabilities, and the dev-only moderates from pass 1 have not changed. Runtime tests ran against the real `out/`, served with gzip by a server that behaves like GitHub Pages.

### Claude Security scan: done, 0 findings, verified

- **What was scanned.** The whole repository at medium effort: a committed copy of the fixed working tree in the reviewer's scratchpad (100 files). The user acknowledged the cost in this session. Nothing was committed in the real repo.
- **Result.** 8 components and 23 researchers, all of whom returned. **0 findings. Verification status: verified.** The duration was 8,157 s.
- **Two candidates were raised, and the panel rejected both as not exploitable:**
  - **`scripts/copy-evidence.mjs:24-36`.** The check `startsWith('evidence/')` would let `evidence/../x` through. But its only input is the committed `legacy/index.html`, which contains no such path.
  - **`scripts/port-content.mjs:62-68`.** The script writes CSS property names into generated JSX as unquoted object keys. But it is a one-time manual tool that neither CI nor any npm hook runs.

  Hardening `copy-evidence` is optional (backend, info): resolve the path and check that it stays under `evidence/`.
- **Where the report is.** `review/security-scan/CLAUDE-SECURITY-20261211-230441/CLAUDE-SECURITY-RESULTS.md`, with `.jsonl`, `.sarif` and the revision stamp. **That folder contains a `.gitignore` of `*`, so `git add review/` will skip it.** Delete that `.gitignore` if the report should be tracked.
  - An agent was asked to look for credential values in the report, the JSONL and the SARIF log. That is a model's best effort, not a guarantee, so look over the files before you share them.
- These results include no follow-up of past security fixes, because the scan listed no earlier commit whose message reads like one. If this is a shallow clone, such as a CI checkout of depth 1, scan a clone with its full history.
- Places that researchers noted as possible flaws and that no follow-up researcher was sent to: 1. The Coverage section of CLAUDE-SECURITY-RESULTS.md names up to 20 of each.

### Status of every pass-1 finding

| ID | Status | How it was verified |
|---|---|---|
| S-1 CSP | ✅ fixed | `scripts/inject-csp.mjs` runs as `postbuild` and writes CSP and referrer meta tags into all 3 HTML files (78, 16 and 16 hashes). In the browser, `<meta charset>` comes first, then the CSP, then `referrer=no-referrer`, and no `<script>` comes before the CSP. `/` and the 404 page show **no CSP violations**. The page hydrates (13 heading anchors are added) and reveals. The theme toggle, lightbox and drawer all work under the CSP. axe and Lighthouse (Best Practices 100) also ran under it. |
| S-2 workflow permissions | ✅ fixed | Top-level `contents: read` only. `pages: write` and `id-token: write` are on the `deploy` job alone. `configure-pages` was removed. |
| S-3 action pinning | ✅ fixed | All 4 actions are pinned to a full SHA, and **each SHA was checked against its tag with `git ls-remote`**: checkout v4.4.0, setup-node v4.4.0, upload-pages-artifact v3.0.1 and deploy-pages v4.0.5 all match. |
| S-4 persist-credentials | ✅ fixed | `persist-credentials: false` on checkout. |
| S-5 links without `rel` | ✅ covered | `<meta name="referrer" content="no-referrer">` is present in the build. |
| S-6 .gitignore | ✅ fixed | `.playwright-cli/` and `.screenshots/` are ignored. |
| S-7 dev audit | ⏸ accepted | Unchanged. Dev-only and not shipped. |
| S-8 JSON-LD escape | ⏸ open (info) | Not changed (`app/layout.tsx:105`). It is still a safe constant. Optional. |
| S-9 clickjacking | ⏸ accepted | Can't be fixed on GitHub Pages. |
| Q-1 drawer focus return | ✅ fixed | At 375 px with a real keyboard, Esc, the close button and an overlay click each return focus to `#menuToggle`. |
| Q-2 drawer focus management | ✅ fixed | Opening the drawer focuses the Close button. Tab ×22 and Shift+Tab stayed inside the drawer (23 of 23 stops). The hero and `.layout` are `inert` while it is open. It has `role="dialog"` and `aria-modal="true"`. A drawer link closes it and scrolls to the section, landing 24 px from the top once smooth scroll ends. |
| Q-3 closed drawer focusable | ✅ fixed | It is `inert` while closed and `aria-hidden` was removed. Tab from the top of the page goes toggle, then the article. axe mobile-closed is clean. |
| Q-4 keyboard lightbox | ✅ fixed (alternative) | Enter on the image link still opens the source, which is the documented alternative. A new **"Enlarge image" button** per figure (38 of them, 44×44 px, visible focus ring, not nested in a link, added after hydration) opens the lightbox with Enter or Space. Focus moves to Close, the credit is visible, and Esc returns focus to the button. |
| Q-5 mobile performance | ⚠️ still below target | Mobile Performance median is **81**. See the comparison and LCP breakdown below. |
| Q-6 target size | ✅ fixed | Credit links are now 46 px tall. axe reports no `target-size` violations. Lighthouse mobile Accessibility is **100**. |
| Q-7 default 404 page | ⏸ open (info) | Still Next's unstyled default with no link home (no `app/not-found.tsx`). It was not assigned. |
| Q-8 scroll-margin on evidence blocks | ⏸ open (info) | `/#limmu` still lands at 0 px. It was not assigned. |

**New in pass 2:**

| ID | Sev | File:line | Description | Suggested fix | Owner |
|---|---|---|---|---|---|
| N-1 | low | `components/MobileNav.tsx:100-107` | axe `aria-allowed-role` (minor, best-practice) fails only while the drawer is open: `role="dialog"` is not an allowed role on a `<nav>` element. | Make the outer element a `<div role="dialog" aria-modal="true" aria-labelledby=…>` and put a `<nav aria-label="Table of contents">` inside it around the list. Behaviour stays the same. | designer |

**axe on the fixed build:** desktop light, desktop dark, mobile with the drawer closed, and lightbox open all show **0 violations**. Mobile with the drawer open shows N-1 only. Reduced motion (emulated) still passes: ready at load, transitions 0 s, `scroll-behavior: auto`. At 375 px there is no overflow.

### Lighthouse mobile: new build vs the original, 3 runs each, medians

All runs used the same setup: Lighthouse 12 with mobile defaults (simulated slow 4G, 4× CPU) in Playwright's headless-shell Chromium 157. Both pages were served locally with gzip. The original was served from `legacy/index.html` with `evidence/` next to it, and its Google Fonts CSS loads from Google, as it did live.

**Why reduced motion is forced.** Under default settings, Lighthouse cannot measure the original at all: 3 of 3 runs ended in `NO_FCP`. A plain Playwright load in the same headless shell does record FCP (312 ms), so the exact cause is not confirmed. The likely cause is the original's whole-`<body>` fade from `opacity: 0`, which waits for `is-ready` (set on `document.fonts.ready`, or after 350 ms; `legacy/index.html:540-556`). The new build has no body fade. To compare like with like, both pages were run again with `--force-prefers-reduced-motion`. Both pages then skip the fade. The new build's numbers are the same either way.

| Median of 3 | **New build** | **Original (legacy)** |
|---|---|---|
| Performance | **81** (82 / 77 / 81) | **72** (75 / 72 / 72) |
| Accessibility | 100 | 96 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| FCP | 2.4 s | 2.5 s |
| LCP | **3.9 s** (the hero `<h1>`) | **28.3 s** (the first `#intro` paragraph) |
| TBT | 231 ms | 0 ms |
| CLS | 0 | 0.002 |
| Bytes on load | 87 KB HTML, 9 KB CSS, 139 KB JS, 250 KB fonts (7 files) | 43 KB HTML, 2 KB CSS, 250 KB fonts (9 files), **28 MB of images (26, all loaded eagerly)** |

With default settings, no forced reduced motion, the new build scores 81 / 81 / 81, with an LCP of 4.06 s. **The new build beats the original by about 9 points under identical conditions.** The original's LCP element is a text paragraph with 27.8 s of render delay. Its `is-ready` gate does not wait for window `load`, so the images do not delay the reveal directly. The 28 s figure is Lighthouse's simulation of the page on slow 4G, which queues 28 MB of eager images ahead of the paragraph, not a measured paint. Read it as "lands after image loading" in the simulation.

### What makes up the new build's ~4 s LCP

The LCP element is the hero `<h1>`. Since the designer's change it is visible at once, so it is **text with no image load**.

**Lighthouse's breakdown (simulated run):**
- TTFB: 453 ms (12%)
- **Render delay: 3,455 ms (88%)**

**What the slow-4G simulation (about 1.6 Mbps) queues before the h1 can render in its final font:**
- the 87 KB document
- 9 KB of render-blocking CSS
- 2 preloaded fonts (81 KB)
- 6 more font files used above the fold, discovered from the CSS (about 210 KB in all, at VeryHigh priority)
- 139 KB of JS

FCP comes at 2.4 s. The LCP candidate updates again when the display face arrives, at about 3.9 s.

**A real throttled trace** (Lighthouse `throttlingMethod: devtools`; trace saved at `review/perf/new-mobile-devtools-throttled.trace.json`, open it in the DevTools Performance panel) measured, rather than estimated:

| What | When |
|---|---|
| HTML done | 1,083 ms |
| CSS done | 1,396 ms |
| Hero fonts done | 1,734 ms |
| **LCP** | **2.4 s** |
| JS chunks finish | 3.0–4.0 s |
| Last fonts | 4.0 s |

- **Main thread:** 1.78 s of style and layout for **1,396 DOM elements**, 334 ms of script evaluation, and **860 ms TBT**.
- **The real bottleneck on a phone is rendering the whole 57-minute article at once, not the network.**
- **Over half the HTML is React Server Component data:** 203 KB of the 357 KB raw `index.html` is `self.__next_f` payload. That is inherent to the App Router.

### What would move mobile Performance (Q-5, designer). Each change needs re-measuring.

1. **`content-visibility: auto` on below-the-fold `.section`s**, with a reasonable `contain-intrinsic-size`. This skips style and layout for off-screen sections, which attacks the 1.78 s of layout and the TBT. Re-test deep links afterwards (`deep-link.js` pins with a ResizeObserver, so it should still hold), and re-test the active-section observer and find-in-page.
2. **Fewer above-the-fold font faces.** 7 to 8 font files load in the first view: 7 (250 KB) in the simulated run, and 8 (about 290 KB) in the devtools trace, where one more face is reached during load. Check which faces the hero and first screen really need (`app/layout.tsx:15-50`). Drop the rest from the first view, or subset them.
3. **Size-matched fallbacks** (`adjustFontFallback`, already Next's default) together with `display: 'optional'` for the display face. That would stop the second LCP when the font swaps, at the cost of first-time visitors on slow connections sometimes seeing the fallback face.
4. Not fixable here: about 139 KB of Next/React runtime JS and the inline RSC payload.

**Realistic expectation:** with 1 and 2, mobile Performance probably lands in the high 80s to low 90s. 95+ on simulated mobile may not be reachable for a single ~57-minute page on the App Router without dropping hydration. **Decision for the orchestrator or user:** keep the 95 target and do items 1 to 3, or accept "beats the original by about 9 points, desktop 100".

Artifacts: `review/perf/lh-mobile-new-median.json`, `lh-mobile-legacy-median.json`, `new-mobile-devtools-throttled.lhr.json` and `.trace.json`.

### Pass 2: could not check

- Same as in pass 1: Safari/WebKit, Firefox, real phones, screen readers and the live GitHub Pages deploy were not tested.
- The legacy comparison needed reduced motion forced, because of the original's body fade (see above). Its default-settings score could not be measured in this browser.

---

## Summary (pass 1)

- **Build gates pass.** `npm run build`, `npm run typecheck` and `npm run check:fidelity` all pass. Fidelity reports zero diffs. The allowlist only adds (69 text runs, 1 id, 11 hrefs, 1 head meta, 1 head script) and removes nothing.
- **Dependencies.** In production: 0 vulnerabilities. Dev-only: 4 moderate.
- **Privacy constraints hold.** No request leaves the site's own origin. No cookies, sessionStorage, IndexedDB, Cache Storage or service worker. localStorage is written only when the reader picks light or dark.
- **The CSP works.** It is proven in a browser with a negative control (see below). It is not in the build yet.
- **Not reviewed: the Claude Security scan did not run.** Its fixed cost confirmation went unanswered, so the skill would not start it (see "Could not check"). **DoD item 7 stays open until it runs.**
- **Three real defects, all in the mobile contents drawer** (Q-1, Q-2, Q-3). Focus return is broken, opening the drawer loses focus, and the closed drawer stays in the Tab order. DoD item 5 requires "returns focus", so this is a regression.
- **Lighthouse misses the 95 target on mobile:** Performance 81–83 and Accessibility 93. Desktop is 100 / 96 / 100 / 100.

## Findings

Severity: critical / high / medium / low / info. Owner rule from the brief: **backend** owns `scripts/`, config, the workflow, `public/` and content generation. **designer** owns `app/`, `components/` and styles.

| ID | Sev | File:line | Description | Suggested fix | Owner |
|---|---|---|---|---|---|
| Q-1 | **high** | `components/MobileNav.tsx:20-23`, `:33-36`; `app/design.css:457-458` | **Focus is not returned when the drawer closes.** While `body.nav-open` is set, the toggle has `visibility: hidden` (design.css:457). `closeNav(true)` and the Esc handler call `toggleRef.current.focus()` straight after `setOpen(false)`, before React removes `nav-open`, so the call does nothing. Tested at 375 px: Esc leaves focus on the now-hidden drawer link, and the close button keeps focus on itself. This breaks DoD item 5 ("closes on Esc and returns focus"). | Move focus after the class is removed. Keep a `returnFocusRef` flag. Then, **in the same effect that toggles `nav-open`, right after `classList.toggle(...)`**, focus the toggle when `open` is false and the flag is set. A separate effect declared before it would fail the same way, because effects run in declaration order. Re-test Esc, the close button and an overlay click. | designer |
| Q-2 | **high** (a11y) | `components/MobileNav.tsx:65-88` | **The open drawer has no focus management.** When the drawer opens, the toggle hides, so focus drops to `<body>`. Nothing traps focus: Tab leaves the drawer and goes on into the page behind it, which also scrolls. The drawer has no `role="dialog"` or `aria-modal`, and the page behind it is not `inert`. Fails WCAG 2.4.3 Focus Order and the "focus trap" check in the brief. | When the drawer opens, focus the close button. While it is open, make the rest of the page `inert` (hero, `.layout`, back-to-top), or trap Tab inside the drawer. Add `role="dialog" aria-modal="true" aria-labelledby` pointing at the "Contents" title. A native `<dialog>` with `showModal()`, as the lightbox uses, gives all of this for free. | designer |
| Q-3 | **medium** (axe "serious") | `components/MobileNav.tsx:66-69` | **The closed drawer is `aria-hidden="true"` but its 17 links and buttons can still be focused.** It is only moved off-screen with a transform. axe `aria-hidden-focus` flags it, and Lighthouse fails the same audit. At 375 px, a keyboard user passes 17 invisible Tab stops before reaching the article. | Set `inert={!open}` on the `<nav>` (React 19 supports it), or `visibility: hidden` when closed, with a delayed visibility transition like the overlay uses. Then `aria-hidden` can be dropped. | designer |
| Q-4 | **medium** (WCAG 2.1.1) | `components/Lightbox.tsx:155-162` (the `onClick` matcher) | **The lightbox cannot be opened from the keyboard.** All 38 article images sit inside `<a target="_blank">` links to the source. The capture-phase click handler only matches when the click target is the `img`. A mouse click opens the lightbox, but Enter on the focused link targets the `<a>`, so the handler skips it and the external source opens in a new tab. Mouse and keyboard users get different behaviour. | Match the link, not only the image: `target.closest('main .dss-block a')` with `a.querySelector('img')` as the image. That covers keyboard "clicks" (`event.detail === 0`) too. If keeping Enter as "follow the link" is intended, add a visible "Enlarge image" button per figure instead. The lightbox already has a "View source" link, so nothing is lost. | designer |
| S-1 | **medium** | none yet (postbuild step); `package.json` scripts | **No Content-Security-Policy ships.** A meta CSP is required by DoD item 7. The exact text and the method are in the CSP section below, tested. | Add `scripts/inject-csp.mjs` as `"postbuild"`, modelled on `review/csp/inject-csp.prototype.cjs`. It hashes every executable inline `<script>` in each `out/*.html` and writes the CSP and referrer meta tags straight after `<meta charSet>`. Add `headAdded` entries in `fidelity-allowlist.json` for the two new meta tags. The workflow needs no change: `npm run build` runs `postbuild` before the fidelity gate. | backend |
| S-2 | **medium** | `.github/workflows/deploy.yml:8-11` | **Write permissions are set at workflow level, so the build job gets them too.** `pages: write` and `id-token: write` reach the job that runs `npm ci`, which executes third-party install scripts. With `id-token: write`, every step sees `ACTIONS_ID_TOKEN_REQUEST_*`, so a compromised dependency could mint an OIDC token and deploy its own Pages artifact. | Set top-level `permissions: contents: read`. Give `build` only `contents: read`, and put `pages: write` and `id-token: write` on the `deploy` job alone. `actions/configure-pages` is not needed for a root-path site with a custom domain, so remove it, or verify after the first run that it works with read-only permissions. | backend |
| S-3 | low | `.github/workflows/deploy.yml:21,23,37,39,51` | Actions are pinned to mutable major tags (`@v4`, `@v5`, `@v3`), which can be moved to new code. | Pin each to a full commit SHA, with a `# vX.Y.Z` comment, and let Dependabot (`github-actions` ecosystem) bump them. | backend |
| S-4 | low | `.github/workflows/deploy.yml:21` | `actions/checkout` keeps the `GITHUB_TOKEN` in `.git/config` (`persist-credentials` defaults to true) while `npm ci` runs. The token is read-only after S-2, so the impact is small. | Add `with: persist-credentials: false`. | backend |
| S-5 | low | `content/sections/*` (14 links; e.g. Wikipedia `Šamaš-šuma-ukin`, `Tiberius`, `penelope.uchicago.edu`, `britannica.com/…Herod`, `sefaria.org.il`) | 14 of the 127 external links have no `rel`. None has `target="_blank"`, so there is **no tabnabbing risk**. They only send a `Referer` header, which the referrer meta tag below covers. They match the original markup. | Covered by `<meta name="referrer" content="no-referrer">` (S-1). Adding `rel` to these links is optional. | backend |
| S-6 | low | `.gitignore` | `.playwright-cli/` (large page snapshots) and `.screenshots/` are untracked and not ignored, so a `git add .` would commit them. `review/` is also untracked; decide whether it belongs in the repo. | Add `.playwright-cli/` and `.screenshots/` to `.gitignore`, or delete them before committing. | backend |
| Q-5 | **medium** (DoD 4) | `app/layout.tsx:15-41` (fonts); `components/boot/reveal.js` | **Mobile Lighthouse Performance is 81–83 (target 95).** It was measured with gzip, as GitHub Pages serves. The LCP element is the hero `<h1>`, at a simulated 4.0 s. **The reveal is not the cause:** it is already capped at 350 ms, and the observed render delay was 242 ms. The 4.0 s is Lighthouse's simulation charging these to the throttled connection:<br>• 7 preloaded fonts (278 KB, out of 28 woff2 files, 764 KiB, in `out/`, including 10 static Fraunces faces)<br>• 142 KB of JS<br>• the render-blocking CSS<br>TBT is 230–290 ms. Desktop scores 100. | Cut bytes on the critical path. Use the Fraunces variable font, or only the weights and italics actually used. Preload only the faces above the fold (the hero's). Drop any unused weights from the other three families. Re-measure. **Leave `reveal.js` as it is** (DoD item 5). | designer |
| Q-6 | low | `app/design.css:757-771` (`.dss-block .ref a`) | axe `target-size` (WCAG 2.2 SC 2.5.8, AA) fails on 9 credit links. They are 18 px tall with 22.2 px clear space, against the 24 px minimum. Together with Q-3, this is why mobile Accessibility is 93. | `.dss-block .ref a { display: inline-block; padding-block: 3px; }`, or more line-height on the `.ref` lines. | designer |
| S-7 | info | `package.json` devDependencies | `npm audit` finds 4 moderate issues in `css-what`, through `cheerio-select`, `css-select` and `cheerio`. They are dev-only: used by `scripts/` at build time with constant selectors, on trusted `legacy/index.html`. Nothing ships. **Do not run `npm audit fix --force`.** It would downgrade cheerio to 0.22.0, a breaking change. | Accept for now. Bump cheerio when a fixed release appears. | backend |
| S-8 | info | `app/layout.tsx:98-101` | The JSON-LD script is a build-time constant (`content/structured-data.json`) and contains no `</`. It is safe as is. | Optional defence in depth: `JSON.stringify(structuredData).replace(/</g, '\\u003c')`. Check that the fidelity JSON-LD deep-equal still passes, which it should, since the JSON value is unchanged. | designer |
| S-9 | info | none (hosting) | Clickjacking: `frame-ancestors` and `X-Frame-Options` only work as HTTP headers, and GitHub Pages cannot set headers. The site is a static article with no state-changing actions, so the risk is negligible. | Accept. If it ever matters, put a CDN that sets headers in front of Pages. | none |
| Q-7 | info | `out/404.html` (Next default) | GitHub Pages serves `404.html` for every missing path. It is Next's unstyled default ("404: This page could not be found.") with no link home. Its inline `<style>` elements are also why the CSP keeps `style-src 'unsafe-inline'`. | Add an `app/not-found.tsx` in the site's style with a link to `/`. | designer |
| Q-8 | info | `app/design.css:550,656` | Deep links to sections land 24 px from the top (`scroll-margin-top: 1.5rem`). Deep links to evidence blocks (`#limmu`, `#11Q13`, `#pilate-stone` and others) land at 0 px, so the block title touches the viewport edge. | Add the same `scroll-margin-top` to `.dss-block[id]`. | designer |

## Proposed CSP and referrer policy

### Why hashes, and why a post-build step

- **Hashes, not `'unsafe-inline'`, for scripts.** A Next static export puts **78 inline `<script>`s** in `index.html` and 16 in `404.html`. They are:
  - the theme script
  - the reveal and deep-link boot scripts
  - the Turbopack bootstrap
  - roughly 74 `self.__next_f.push(...)` React Server Component payload chunks

  The site takes no user input, so `'unsafe-inline'` would be a defensible choice. But hashes can be automated cheaply and give a real policy, so use them.
- **The hashes change on every content or build change**, and `404.html` has its own set. The meta tag also cannot be written in `app/layout.tsx`: it would be serialised into the same RSC payload it hashes, which is circular. So it has to be added by a **post-build step** that reads each `out/*.html`, hashes its executable inline scripts, and inserts the tags.
  - `type="application/ld+json"` blocks are data and are not executed, so they need no hash.
  - Where the tags go matters. A meta CSP only covers elements after it, so it must come straight after `<meta charSet="utf-8"/>`, before the first `<script>`.
- **No `'strict-dynamic'`.** It would block the parser-inserted `<script src="/_next/...">` chunks.
- **`style-src 'unsafe-inline'`, on purpose.** These need it:
  - 79 `style=""` attributes (2 distinct values) in `index.html`
  - Next's default `404.html` (inline `<style>` elements and 4 style attributes)
  - the `<noscript><style>` fallback, which takes effect when JavaScript is off

  A stricter `'unsafe-hashes'` variant worked on `index.html` in Chromium, with no violations and the styles applied. But it needs extra hashes per page and depends on browser support for `'unsafe-hashes'`. With no user-controlled markup, there is no practical CSS-injection risk, so it is not worth that cost.
- **Directives left out on purpose:** `frame-ancestors`, `report-uri`, `report-to` and `sandbox`. Browsers ignore them in a meta tag and log a console warning.

### Directive template (what the post-build script writes)

```
default-src 'self'; script-src 'self' <sha256 of every executable inline script in this file>; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests
```

The two tags, inserted straight after `<meta charSet="utf-8"/>`:

```html
<meta http-equiv="Content-Security-Policy" content="…template above, with this file's hashes…"/>
<meta name="referrer" content="no-referrer"/>
```

**Referrer policy:** `no-referrer`. The site makes no third-party requests and has no analytics, so it needs no referrer. This also covers the 14 same-tab external links (S-5). The links that open in a new tab already have `rel="noreferrer"`.

### Exact text for this build

These are only valid for the build reviewed here. Any change to the content or a dependency changes the hashes. That is why it has to be a post-build step and not a hand-written string.

- `index.html`: [`review/csp/csp-index.html.this-build.txt`](csp/csp-index.html.this-build.txt) (4,440 characters, 78 hashes)
- `404.html` / `_not-found.html`: [`review/csp/csp-404.html.this-build.txt`](csp/csp-404.html.this-build.txt) (16 hashes)
- Prototype injector: [`review/csp/inject-csp.prototype.cjs`](csp/inject-csp.prototype.cjs). It is for backend to port to `scripts/inject-csp.mjs`. Its args: `<out dir> [unsafe-inline|hashes] [drop]`. The last two exist only for testing.

### How it was tested

1. Copied `out/` to the scratchpad and injected the tags with the prototype. Served the copy with a small static server that behaves like GitHub Pages (exact file, then `.html`, then `404.html` with status 404).
2. **Built-in browser pane (Chromium):** `/`, `/#evidence` and `/does-not-exist` (the 404 page) showed **no console messages**. The page hydrated: 13 heading-anchor controls were added and the toast mounted. It revealed (`html.is-ready`). The theme toggle, lightbox and mobile drawer all worked under the CSP. All 38 images loaded.
3. **Negative control:** with one hash removed (the theme script's), the console shows "Executing inline script violates … script-src …", so the policy really is enforced and the clean run means something.
4. **Playwright headless Chromium**, under the same CSP: axe runs and Lighthouse **Best Practices 100**. That score covers console errors. Lighthouse's own CSP audit (`csp-xss`) is informational and does not count toward the score, so step 3 is what proves the CSP is enforced. The only CSP message in those runs came from axe's own injected script, which is the test harness, not the site.

## Scores

**Lighthouse 12** run in Playwright's headless-shell Chromium 157 against the CSP-injected build, **served with gzip** as GitHub Pages serves. Two runs, with matching results:

| | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| Mobile (default throttling) | **81 / 83** ✗ | **93** ✗ | 100 | 100 |
| Desktop preset | 100 | 96 | 100 | 100 |

Mobile metrics: FCP 1.2 s, **LCP 4.0 s** (hero `<h1>`), TBT 230–290 ms, CLS 0, Speed Index 1.2 s. Desktop: FCP 0.3 s, LCP 0.8 s, TBT 0 ms, CLS 0.

Without gzip, mobile Performance was 64. That is not representative, because GitHub Pages compresses. Mobile Accessibility is below 95 only because of Q-3 and Q-6. Fixing both should take it to about 100.

**axe-core 4** (WCAG 2.0/2.1/2.2 A and AA plus best-practice):

| State | Violations |
|---|---|
| Desktop, light | `target-size` ×9 (Q-6) |
| Desktop, dark (`prefers-color-scheme: dark`) | `target-size` ×9 (Q-6); no contrast failures |
| Mobile 375, drawer closed | `aria-hidden-focus` (Q-3) |
| Mobile 375, drawer open | none |
| Lightbox open | none |

## Quality checks: what passed

| Check | Result |
|---|---|
| `npm run build` (fresh, after `rm -rf out .next`) | Pass |
| `npm run typecheck` | Pass |
| `npm run check:fidelity` | Pass, "zero diffs" (10 of 10 checks) |
| `out/` hygiene | No `.map` files. No dev files. 26 evidence images only (the 5 unused ones are not published). `CNAME`, `.nojekyll`, `robots.txt` and `sitemap.xml` present. `.txt` files are normal RSC payloads. |
| Secrets | None. Grepped every file outside `node_modules`, `.git` and build output for key, token and password patterns; the only matches were prose. No `.env` files. All 157 lockfile packages resolve from `registry.npmjs.org` and carry integrity hashes. |
| `dangerouslySetInnerHTML` / `innerHTML` | Only build-time constants: the theme script, the JSON-LD (constant, no `</`), `reveal.js`, `deep-link.js` and the noscript CSS. `Lightbox` and `HeadingAnchors` build their icons with DOM calls. No `innerHTML`, `insertAdjacentHTML`, `eval` or `document.write`. |
| URL hash handling | `deep-link.js` decodes the hash and passes it only to `getElementById` and `scrollIntoView`. `HeadingAnchors` builds `#id` from an element id, not from the URL. Safe. |
| localStorage handling | The theme script and `ThemeToggle` only accept `"light"` or `"dark"`, inside `try/catch`. Choosing "system" calls `removeItem`. **Verified:** a fresh profile with "system" picked wrote nothing; dark wrote `{"theme":"dark"}`; back to "system" left the store empty. No cookies, sessionStorage, IndexedDB, caches or service workers. The privacy note (now on) describes this accurately. |
| External links | 127 in total. Every `target="_blank"` link has `rel="noopener noreferrer"`, including the Credits table and the lightbox's "View source" link. 14 same-tab links have no `rel` (S-5, harmless). |
| TOC and deep links | All 13 TOC hrefs resolve, and the mobile TOC matches the desktop TOC. All 76 internal `#` links resolve. Fresh loads of `/#intro`, `#calc-scripture`, `#evidence`, `#rashi`, `#model-458`, `#reference`, `#conclusion`, `#360-year`, `#pilate-stone`, `#limmu` and `#11Q13` all stayed pinned once loading finished. The active-section highlight follows (`#conclusion`, `#360-year`). |
| Lightbox (once opened) | Opens as a modal `<dialog>`. Focus moves to Close, Tab stays inside the dialog, Esc closes it, and focus returns to the image link. The credit is copied in full and **visible** (inside the viewport, contrast OK). "View source" is `noopener noreferrer`. Opening it with the keyboard fails: see Q-4. |
| Theme toggle | Works on desktop and in the drawer, and the two stay in sync. See the localStorage row. |
| Reduced motion | Emulated `prefers-reduced-motion: reduce` in Playwright: `html.is-ready` is set at load, hero and drawer transitions are 0 s, and `scroll-behavior` is `auto`. A global rule disables every transition and animation. "Back to top" checks the setting too. |
| Mobile 375 px | No horizontal overflow (scrollWidth equals clientWidth, 375). Screenshots: `review/mobile-375-hero.png`, `review/mobile-375-evidence.png`. |
| Network | During a full load and a scroll to the bottom, all 41 resources came from the page's own origin. No font, analytics or third-party requests. |

## Could not check

1. **Claude Security scan: not run.** This is a blocker for DoD item 7. The skill (`claude-security:claude-security`, "Scan codebase", full scan at medium effort) always asks one fixed cost confirmation before it starts. Nobody answered it within 60 seconds, so the skill created nothing and launched nothing. Its rules forbid re-asking in plain text or standing in for the scan with other agents.
   - **To unblock it:** the user asks for it again **in this reviewer session, in their own words**, accepting the cost. A message relayed by the orchestrator does not count as their acknowledgment. For example: *"Run the Claude Security scan on the whole repo at medium effort. I understand it may take a long time and use a lot of tokens."*
   - **A caveat for that run:** almost all of the new code (`app/`, `components/`, `content/`, `lib/`, `scripts/`, `.github/`) is **untracked in git**. Only 39 files are tracked, mostly `evidence/`, and the scan sizes its plan from `git ls-files`. For a meaningful scan, commit first, or let me scan a committed copy in my scratchpad. The orchestrator or the user should pick one.
   - **A second caveat:** the scan writes its report to a gitignored `CLAUDE-SECURITY-<timestamp>/` folder at the repo root, which is outside `review/`. Approve that, or let me move the report into `review/` afterwards.
2. **Real devices and other browsers.** Every runtime test ran in Chromium (the built-in pane and Playwright's headless shell). Not tested: Safari/WebKit, Firefox, real iOS/Android, or screen readers (NVDA, VoiceOver). Reduced motion was emulated, not set at the OS level.
3. **Lighthouse fidelity.** The scores come from headless-shell Chromium on this machine, against a local server with gzip. GitHub Pages' CDN latency, HTTP/2 and caching will differ. Run Lighthouse or PageSpeed Insights again on the live URL after deploy.
4. **The deploy workflow has never run.** Its syntax and permissions were reviewed, but the Actions run itself was not tested. That includes whether `configure-pages` still works under the tighter permissions in S-2.
5. **GitHub Pages behaviour** (custom domain, HTTPS enforcement, how the real 404 is served) was simulated locally, not observed.
6. **Lightbox keyboard flow on touch screen readers** (TalkBack, VoiceOver gestures) was not tested.
