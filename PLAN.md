# 490years.com: Next.js rebuild plan

## Goal

Rebuild 490years.com as a Next.js (App Router, static export) site with a modern design that is good to read. Keep 100% of the current article content: all text, media, links and anchors. Then ship it to GitHub Pages at the same domain, with a legal and security sign-off.

### Definition of done

1. `npm run build` produces a static `out/` that deploys to GitHub Pages under `490years.com` (CNAME, `.nojekyll`, Actions workflow).
2. **Fidelity gate passes.** `scripts/fidelity-check.mjs` compares the original `index.html` with `out/index.html` on:
   - visible text
   - every anchor `id`
   - every external `href`
   - every image `src` and `alt`, plus its attribution line
   - the Hebrew spans

   The diff must be zero, apart from additions listed in `fidelity-allowlist.json` (legal notices, credits).
3. **Metadata matches.** SEO and social metadata match the original: title, description, canonical, OG/Twitter, JSON-LD, sitemap and robots.
4. **The design is reader-first.**
   - comfortable line length and a clear type scale
   - sticky table of contents with the current section highlighted
   - a reading-progress indicator
   - an image lightbox that keeps the credits
   - light and dark themes
   - `prefers-reduced-motion` respected
   - WCAG 2.2 AA
   - Lighthouse 95+ on Performance, Accessibility, Best Practices and SEO
5. **The four original behaviours are ported:**
   - reveal once fonts are ready
   - deep-link pinning while the page loads
   - a mobile table of contents that closes on Esc and returns focus
   - the active-section observer
6. The legal review (`legal/LEGAL.md`) is done, and its required changes are in the site.
7. The security review has run: Claude Security scan, `npm audit`, and a meta CSP. It reports no open high or critical findings.
8. `README.md` (the article's source text) is untouched.

## Content rules (every session)

- **Never retype or reword article text.** Port it by mechanical conversion, using a script that turns HTML into JSX or MDX. Designers change styling only.
- **Keep every anchor ID** (`#intro`, `#calc-scripture`, `#evidence`, `#rashi`, `#model-458`, `#reference` and the rest). Inbound links depend on them.
- **Keep every external link**, every one of the 38 images, and the credit line next to each image.
- **Keep the originals in `evidence/`.** Optimised AVIF and WebP copies are fine as well.
- **Add no analytics, trackers, ads or third-party embeds.** Fonts are self-hosted through `next/font`.

## Sessions and ownership

| Session | Role | Writes only | Starts |
|---|---|---|---|
| Orchestrator (this chat) | Assigns work, relays messages, reports to you | `PLAN.md` | Now |
| **backend** | Moves the site to Next.js, ports it faithfully, sets up the fidelity gate, SEO and deploy | The app scaffold, `app/`, `content/`, `scripts/`, `public/`, `.github/`, configs | Phase 1 |
| **legal** | Audits image licences, the scripture translation, privacy, disclaimers and GDPR, and writes the exact credit and notice text | `legal/` | Phase 1 (runs alongside backend) |
| **designer** | Phase A: design direction and tokens, plus picks from 21st.dev, written to `design/DESIGN.md`. Phase B: builds the design into the app | `design/`. In phase B, also `app/` and `components/` styling | Phase A now. Phase B after backend reports done |
| **reviewer** | Security review with the Claude Security skill, `npm audit` and CSP, then re-runs the fidelity gate and checks a11y and Lighthouse in a browser | `review/` | After every other session reports done |

All sessions share this checkout on `latest_branch`, which starts from `origin/main` at `3baaaf0`. Only one session writes app code at a time. **No session commits or pushes.** The orchestrator asks you before anything is committed.

## Phases

1. **Phase 1.** Backend ports the site. Legal audits it. Designer writes the design direction.
2. **Phase 2.** Designer builds the design into the app. The orchestrator passes legal's required changes to whoever owns the affected files.
3. **Phase 3.** Reviewer runs the security, fidelity, accessibility and performance checks and gives feedback. The orchestrator sends fixes back to the right session, then the reviewer checks again.
4. **Phase 4.** The orchestrator reports to you and asks before any commit, push or deploy.

## Reporting protocol

Each session ends every turn with a status block:

- `STATUS: done | blocked | in-progress`
- the files it changed
- what it checked, and how
- open questions for the orchestrator
