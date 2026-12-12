# 490years.com: Design direction and tokens (Phase A)

Owner: designer session. Scope: presentation only. The article text, anchor IDs, external links, the 38 images and their credit lines are not changed by anything in this file.

Register: **brand** (long-form content: design is part of how the argument is received). Product context is set by the brief, not by an interview. See the next section.

## 0. Product context (from the brief)

Set by the orchestrator. The user prefers acting on the brief to a Q&A, so the impeccable `PRODUCT.md` interview is skipped and this section stands in for it.

- **What it is:** a reader-first, long-form scholarly article on the Daniel 9 "490 year" prophecy. One long argument, with scripture, Hebrew, equations, summary tables and 38 museum and archive images.
- **What it must do:** be practical to read, navigate and print. A reader should always know where they are in the argument and be able to check a claim against its source.
- **What it should feel like:** a "wow" first impression, with a modern, confident design. The wow comes from the hero, the rhythm of the page and the image presentation, not from decoration.
- **Non-negotiable:** text, anchors, links, images and credits do not change. Presentation only.

---

## 1. Creative direction: "The working folio"

**Scene.** A reader at a desk in the evening, on a laptop or a phone, with the Bible open beside them. They are checking a scripture reference against a sentence, moving between a claim and the museum image behind it, and sometimes printing the piece for a study group. They want a calm, paper-like reading surface, a clear sense of where they are in a long argument, and no distraction.

**Aesthetic lane.** A scholarly folio: the calm of a university press monograph, with the image captions and archival care of a museum catalogue. This is not the editorial-magazine lane (italic display, mono labels, three rule-separated columns, no imagery). The article has 38 real photographs of documents and objects, so the design has to hold them well.

**Three ideas that make it specific to this article, not a template:**

1. **Rubrication.** Medieval manuscripts marked section starts, numerals and key terms in red. Here the seal red does that job: section numbers, the active table-of-contents marker, the reading-progress bar, and the first letter of the decree paragraph. It is the one accent, used sparingly.
2. **Captions like wall labels.** Each image's credit sits under it in the UI sans, at a readable size, never hidden in a tooltip. The lightbox keeps the credit visible too.
3. **Hebrew as text, not decoration.** Hebrew uses Frank Ruhl Libre at the same optical size as the surrounding English, with more line height. It reads as part of the sentence.

**Colour strategy.**
- **Hero: Drenched.** The midnight of the existing title card fills the first screen, and the timeline is the only thing on it.
- **Reading surface: Restrained.** Warm paper, ink, and seal used on no more than about 10% of the surface.
- **Dark theme: Drenched night reading surface** with vellum text, so the dark mode belongs to the same folio.

**Things this direction deliberately avoids** (checked against the impeccable bans): gradient text, glass cards, a hero-metric template, identical icon cards, modals as the first thought, and side-stripe borders. The current site uses `border-left` accents on `.citation` (2px) and `.citation-card` (3px). Those are side-stripe borders, so they are rewritten below (section 6, item 8).

---

## 2. Type

### Families (all self-hosted through `next/font/google`)

| Role | Family | Axes and subsets | Notes |
|---|---|---|---|
| Display: hero, h1, h2 | **Fraunces** | variable, `opsz`, `SOFT` 0 to 50, weight 400 to 700 | Already the shipping display face. Kept deliberately (see open question 1). |
| Reading: body, lead, equations, blockquotes | **Source Serif 4** | variable `opsz`, 400, 600, italic 400 | Already the reading face. |
| UI and small text: TOC, labels, credits, buttons, metadata | **Source Sans 3** | 400, 600; latin | **New.** Same superfamily as the reading face. Replaces the mono labels. |
| Hebrew (and Hebrew fallback everywhere) | **Frank Ruhl Libre** | 400, 500; subsets `hebrew`, `latin` | Already loaded today. |

**IBM Plex Mono is removed.** The mono labels were a costume. Dates and figures use Source Serif with `font-variant-numeric: tabular-nums` (in tables and equations) or `oldstyle-nums` (in running text).

Font loading: `display: swap`. Preload Source Serif 4 (regular) and Fraunces only. Hebrew loads only on pages that contain Hebrew, through `unicode-range`, which `next/font` handles.

### Scale (ratio 1.25, body 18px)

| Token | Size | Use |
|---|---|---|
| `--text-xs` | 13px (0.8125rem) | UI labels, credit lines, metadata. Never below 13px. |
| `--text-body` | 18px (1.125rem), line-height 1.72 | Running text |
| `--text-lead` | 22.5px (1.406rem), line-height 1.45 | Lead paragraph, h4 |
| `--text-h3` | 28px (1.758rem), line-height 1.25 | h3 |
| `--text-h2` | `clamp(1.95rem, 1.55rem + 1.5vw, 2.75rem)` | h2 (31 to 44px) |
| `--text-h1` | `clamp(2.5rem, 2rem + 2.5vw, 3.75rem)` | Page h1 |
| `--text-display` | `clamp(3rem, 2.2rem + 5vw, 6.5rem)` | Hero title |

Step ratios: 13 to 18 is 1.38, 18 to 22.5 is 1.25, 22.5 to 28 is 1.25, 28 to 35 is 1.25, 35 to 44 is 1.25. Everything is at least 1.25 apart except the small-text step, which is already larger.

### Measure and details
- Body measure: `max-width: 68ch`. Headings and the lead can go to 72ch. Figures may break out to 1080px.
- `text-wrap: pretty` on paragraphs, `text-wrap: balance` on headings.
- Running text uses `font-variant-numeric: oldstyle-nums`. Tables and equations use `lining-nums tabular-nums`.
- Hero text: line-height plus 0.05 over body, since light text on dark needs more air.
- Hebrew: `line-height: 1.9`, size 1.08em to match the English x-height, `unicode-bidi: isolate`. The existing `dir` attributes stay as they are.
- No all-caps body text. Caps are only for 13px UI labels, and only sparingly.

---

## 3. Colour

Every text pair below was checked with the WCAG 2.x contrast formula (script run in the designer's scratchpad). All text pairs are at least 4.5:1, and the accent pairs pass for focus rings (3:1 minimum). The hex values are the source of truth for now. Phase B writes them as OKLCH with the same neutrals tinted toward the paper hue, and re-runs these ratios.

### Light (reading surface)

| Token | Hex | Role | Contrast |
|---|---|---|---|
| `--paper` | `#efe6cf` | Page background (vellum) | n/a |
| `--paper-raised` | `#f7f2e4` | Figure and equation panels, citation cards | n/a |
| `--paper-deep` | `#ddcfa4` | Hairline rules, dividers | decorative only (1.56:1, not used for meaning) |
| `--ink` | `#2a2013` | Body text, headings | 12.85:1 on paper |
| `--ink-muted` | `#5b503c` | Captions, credits, metadata | 6.36:1 on paper, 7.07:1 on raised |
| `--seal` | `#6b2626` | Rubrication: section numbers, active TOC marker, progress bar, focus ring | 8.75:1 on paper |
| `--link` | `#7a4a16` | Links (always underlined) | 5.99:1 on paper |

### Dark (hero and dark theme)

| Token | Hex | Role | Contrast |
|---|---|---|---|
| `--night` | `#131b2a` | Hero and dark background (existing midnight) | n/a |
| `--night-raised` | `#1c2a40` | Dark panels | n/a |
| `--night-edge` | `#4a6485` | Timeline hairlines only | decorative |
| `--vellum` | `#efe6cf` | Dark body text | 13.87:1 on night |
| `--muted` | `#a9b7c9` | Dark captions and metadata (lifted from `#93a5ba`) | 8.46:1 on night |
| `--gold-bright` | `#c99a4a` | Dark links, timeline flag text | 6.74:1 on night |
| `--seal-bright` | `#d4847a` | Dark rubrication, focus ring | 6.06:1 on night |

### Rules
- Seal stays under about 10% of any reading view. Links are gold, not seal, so the two never compete.
- Images in dark mode get `filter: brightness(0.92)`. They are never inverted.
- Light and dark follow `prefers-color-scheme` by default. A three-way control (system, light, dark) sits in the header. The theme is set by an inline script before first paint, to avoid a flash.
- Theme storage (orchestrator decision): write to `localStorage` (key `theme`) **only when the reader explicitly picks light or dark**. Picking "system" writes nothing, and it removes any stored value so the stored state matches the choice. No cookies, no other storage, no third-party calls. Basis (orchestrator ruling b): a setting the reader asked for, under the strictly-necessary exemption in PECR reg 6(4). The reviewer double-checks the code.

---

## 4. Space, shape, motion

**Spacing** (4px base): `4 8 12 16 24 32 48 72 112`. Section starts get 72px above on desktop, 48px on mobile. Paragraphs are separated by 1em. Headings sit closer to the text that follows them than to the text before, so sections group visually.

**Radii:** `--radius-sm: 2px` (figures, equations, tables, citation cards). `--radius-md: 6px` (buttons, the sheet). `--radius-pill: 999px` (the back-to-top control on mobile).

**Elevation:** none in the reading column. The lightbox alone uses one soft shadow: `0 28px 60px -28px rgb(19 27 42 / 0.55)`.

**Motion tokens:**
- `--ease-out: cubic-bezier(0.25, 1, 0.5, 1)` (quart)
- `--ease-expo: cubic-bezier(0.16, 1, 0.3, 1)` (expo, hero only)
- `--dur-fast: 160ms`, `--dur-base: 280ms`, `--dur-hero: 1200ms`

Only `transform`, `opacity` and `stroke-dashoffset` are animated. The progress bar uses `transform: scaleX()`. No layout properties are animated. No bounce or elastic easing.

**Reduced motion** (`prefers-reduced-motion: reduce`): every duration becomes 0ms. The hero shows its finished state. Smooth scrolling is off. The reading-progress bar still updates, because it shows position and is not decoration.

---

## 5. Layout and the hero

### Breakpoints
- **≥1280px:** a sticky TOC rail on the left (16rem wide). The article column is 68ch. The right gutter is empty and is used only by figure captions that run wide.
- **900 to 1279px:** no rail. The contents control opens the sheet. The article stays 68ch and centred.
- **<900px:** single column. A fixed bottom bar holds the contents control and the back-to-top control.

### Hero concept: the timeline as the first thing you read

The midnight title card is kept. The title is set in Fraunces at `--text-display`, left-aligned, on the midnight drench. Below it, the five-point timeline runs across the full width, in the same five events and labels:

- **Track:** a 1px `--night-edge` hairline. The seal-bright line draws from left to right once, over 1.2s on `--ease-expo`, using `stroke-dashoffset`.
- **Nodes:** each node appears 180ms after the line reaches it. The two flags (Beginning, Fulfillment) extend upward on their own short hairline.
- **Labels:** year labels rise 8px and fade in. The year is in Fraunces, the event label in Source Sans 3.
- **Spacing:** the five points stay equally spaced. This is a sequence of events, not a scale drawing. A drawing to scale would crowd 27 AD, 30 AD and 34 AD together and imply something the article does not claim. The labels keep the real dates exactly as the article writes them (~457 BC, ~27 AD, Apr 7, 30 AD, ~34 AD, Aug ~30, 70 AD), so nobody reads the spacing as a scale. Confirmed by the orchestrator.
- **Mobile (<720px):** the same DOM is re-laid as a vertical rail with CSS grid rows. No JavaScript is needed for either layout.
- **No canvas, WebGL, parallax, or scroll-jacking.** The animation is CSS keyframes only, so it also works in the static export before any script runs.
- **Reduced motion:** all nodes and labels are visible immediately.

The existing "reveal once fonts are ready" gate is kept, with its timeout fallback, so the hero never shows a font swap.

---

## 6. Reader features

| # | Feature | Behaviour and build notes | 21st.dev pick |
|---|---|---|---|
| 1 | **Sticky TOC (desktop)** | The h2 list, with h3 nested. Scroll-spy with `IntersectionObserver` (the existing active-section observer, ported). The active item gets a 2px seal marker at its left edge and weight 600. Anchors stay as they are. | **23554** Scroll Spy (behaviour). **34516** Table of Contents (structure). |
| 2 | **Mobile contents sheet** | A `<dialog>` bottom sheet with a drag handle. Esc closes it, focus is trapped while open, and focus returns to the trigger on close (the existing behaviour). | **31360** Drawer (bottom sheet). |
| 3 | **Reading-progress bar** | 2px seal bar, fixed at the top, `transform: scaleX()` driven by scroll. `aria-hidden`. Not smoothed under reduced motion. | **23553** Reading Progress. |
| 4 | **Reading time** | "N min read" under the title. Word count is taken at build time, at 230 words a minute. **New visible text: needs an allowlist entry and legal sign-off.** | none (plain text) |
| 5 | **Back to top** | Appears after one viewport. Bottom-right on desktop, bottom-centre pill on mobile. Focus ring is visible. | **1745** Scroll Button (variants: default, pill, progress). |
| 6 | **Heading anchor links** | A small link control at the start of each heading, shown on hover and focus, and at 60% opacity on touch devices. It copies the page URL with the heading's existing ID. A short confirmation appears in an `aria-live` region. **New visible text ("Link copied"): needs the allowlist.** | none. About 40 lines of custom code. |
| 7 | **Image lightbox** | A `<figure>` opens a `<dialog>` with the image at up to 92vw by 88vh. The `<figcaption>` and credit line are shown under the image and cannot be hidden. Esc closes, focus is trapped and returns to the figure. A 2x zoom toggle sits on the image. Arrow keys move between images only when there is more than one. Driven by the image data (section 12). | **19197** Image Preview (structure). |
| 8 | **Citation cards** | The `.citation` and `.citation-card` side borders are removed. The card becomes a `--paper-raised` panel with a 1px `--paper-deep` hairline border, a seal numeral at the top, and the source text below. | **19314** Citation (layout of source metadata). |
| 9 | **Scripture blockquotes** | No side border. A large Fraunces opening mark hangs in the margin at desktop widths, and the verse text is set in Source Serif 4 italic at `--text-lead`. The reference sits under it in Source Sans 3 at `--text-xs`, in `--ink-muted`. | none (custom). |
| 10 | **Equations** | `.equation`, `.eq` and `.eq-list` sit in a `--paper-raised` panel with a 2px radius, centred within 68ch. Source Serif 4, `tabular-nums`. Overflow scrolls inside the panel. | none (custom). |
| 11 | **Tables** | Plain semantic tables. Header row in Source Sans 3 600 at `--text-xs`. Rows are separated by `--paper-deep` hairlines. Numbers are right-aligned with tabular figures. A wrapper with `overflow-x: auto` and `tabindex="0"` (so keyboard users can scroll it) shows edge fades when there is more to see. | none. The interactive data tables on 21st (for example **2750**) are sortable app tables. They would add JavaScript and weight that an article does not need. |
| 12 | **Print stylesheet** | Single column, paper background, ink text. TOC, progress, back-to-top, sheet and lightbox are hidden. External links print their URL in brackets. Figures do not split across pages. The credits section prints in full. | none. |

**Build notes for the backend port (non-content changes only):**
- Wrap each `<table>` in a `<div class="table-scroll" tabindex="0">`.
- Keep `<figure>` and `<figcaption>` as the image wrapper, with the credit line inside the `<figcaption>`.
- Keep `<dl>` for the credits index and `<blockquote>` for scripture.
- Keep all `lang` and `dir` attributes.

---

## 7. Accessibility, dark mode and reduced motion

- **Focus:** a 2px ring with a 3px offset. `--seal` on paper (8.75:1), `--seal-bright` on night (6.06:1).
- **Touch targets:** at least 44px square, including the header theme control.
- **Skip link** to the article start, visible on focus.
- **Keyboard:** TOC, sheet, lightbox and back-to-top work with keyboard alone. The lightbox returns focus to the figure it opened from.
- **Language:** `lang="en"` on the root and `lang="he"` on Hebrew spans, as they are today.
- **Colour is never the only signal:** the active TOC item has a marker and a weight change, not only a colour.

---

## 8. Credits & Licences section, footer and notices

**Credit lines are never truncated or clamped.** No `line-clamp`, no `text-overflow: ellipsis`, no fixed `max-height` or `overflow: hidden` on any credit line or figcaption. The credit wraps in full, on mobile, in the page and in the lightbox. (Orchestrator instruction, from legal §5.)

**Section.** A new `<section id="credits" aria-labelledby="credits-title">` placed after the last article section and before the footer. Its heading is "Credits & Licences" in `--text-h2`. The text comes from `legal/LEGAL.md` §4.2, set as a `<dl>` grouped by image number, with each entry showing the image title, the credit line and the licence. The per-image credit line next to each image stays where it is. The index is an addition.

**Blocks to build in Phase B, with legal's exact copy (no rewording):**

| Block | Legal ref | Placement |
|---|---|---|
| Footer notice | §4.1 | Footer, after the existing footer line "By now I've accepted · Jesus is Lord" |
| Credits & Licences page intro and rows | §4.2 | The `#credits` section |
| Scripture notice | §4.3 | Credits section only, never the article. Built behind a flag that is **off by default** (ruling c). "Used by permission" is not published until the user confirms in writing |
| Privacy note | §4.4 | A separate `/privacy` page, with a "Privacy" link in the footer. Never in the article body |
| Disclaimer | §4.5 | Above the article, or in the footer. Pick one in Phase B and say which |
| Accessibility statement | §4.6 | Included, short, in the footer or credits area (ruling d) |

**Nothing containing `[DECIDE]` or `[CONFIRM]` ships (ruling e).** The user-gated blocks (the scripture notice, the privacy note's contact route, the footer notice's licence line and author-confirmation line, and any contact route) sit in one config, `content/legal-flags.ts` (proposed; backend owns `content/`). Every flag is **off by default**. A block renders only when its flag is switched on, and a flag is switched on only after the user's decision. Each flag's allowlist entry says why. Section 13 lists the flags.

**Allowlist.** Every new string above gets an entry in `fidelity-allowlist.json`, as an addition, with the reason given.

- The `id="credits"` anchor is new. Approved by the orchestrator. It goes in `fidelity-allowlist.json` in Phase B.
- The heading and body copy are new visible text, so they also go on the allowlist. Until `legal/LEGAL.md` is final, use clearly marked placeholders. Take the exact credits, footer and privacy wording from `legal/LEGAL.md` when legal finishes.

**Footer.** A narrow footer on a `--paper-deep` top hairline, in Source Sans 3 at `--text-xs`. It holds: a link to Credits & Licences (`#credits`), a link to the legal notice that legal writes, the site domain, and a back-to-top link. No social icons, no trackers, no third-party embeds. Legal decides the wording of any notice.

---

## 9. 21st.dev picks (summary)

The picks are for structure and behaviour only. Every visual is re-skinned with the tokens above.

Each pick was checked in Phase B with `find({ id })`. Every ID returned a component whose name matches the row below. The link is the 21st.dev install page, taken from each result's install command (`https://21st.dev/r/<author>/<slug>`).

| Feature | Pick | ID | Verified name | Link |
|---|---|---|---|---|
| Scroll-spy TOC | Scroll Spy | 23554 | Scroll Spy | https://21st.dev/r/ddoemonn/scroll-spy |
| TOC structure | Table of Contents | 34516 | Table of Contents | https://21st.dev/r/appica-dev/toc |
| Mobile sheet | Drawer | 31360 | Drawer | https://21st.dev/r/wensity/drawer |
| Reading progress | Reading Progress | 23553 | Reading Progress | https://21st.dev/r/ddoemonn/reading-progress |
| Back to top | Scroll Button | 1745 | Scroll Button | https://21st.dev/r/ibelick/scroll-button |
| Lightbox | Image Preview | 19197 | Image Preview | https://21st.dev/r/arihantcodes_1f7b8c4d/image-preview |
| Citation layout | Citation | 19314 | Citation | https://21st.dev/r/tool-ui/citation |
| Hero timeline (no direct match) | Milestone Timeline Feature (reference only) | 29502 | Milestone Timeline Feature | https://21st.dev/r/uiable/feature-24-milestone-timeline |

Note: several picks ship React, Tailwind and shadcn code, and none of it is copied in. The build uses the site's own vanilla scripts and CSS.

**Gaps.** No 21st.dev pick fits the hero timeline closely enough, so it is custom, using the timeline ideas above as reference only. Heading anchors, equations, scripture blockquotes, tables and print are custom.

---

## 10. Implementation notes for Phase B

- **Tokens:** define them once in the Tailwind v4 `@theme` block, using the names in this file. Map shadcn-compatible variables (`--background`, `--foreground`, `--ring`, and so on) to the same values, so the `Sheet` and `Dialog` primitives inherit the folio palette.
- **Dark mode:** `class` strategy on `<html>`, set by an inline script before paint.
- **Fidelity:** no text, anchor, link or image changes. The new visible strings (reading time, "Link copied", the credits section and footer copy) get entries in `fidelity-allowlist.json` in Phase B. Each entry is an addition only and says why. The backend owns that file and is idle by then.
- **Performance:** no JavaScript is needed for the hero animation, the print styles or the table scroll. The TOC, sheet, progress, lightbox and back-to-top share one small client bundle.

---

## 13. User-gated flags (`content/legal-flags.ts`, all off by default)

Proposed to backend. Each flag gates one block. Each flag's allowlist entry says why.

| Flag | Gates | Default | Turned on when |
|---|---|---|---|
| `scriptureNotice` | §4.3 scripture notice on Credits | off | the user confirms the NRSVue rights position in writing |
| `privacyContact` | contact route in §4.4 privacy note | off | the user decides the contact route |
| `footerLicence` | the author's text licence line in the §4.1 footer notice | off | the user decides CC BY-NC-SA 4.0 or All rights reserved |
| `authorAffiliation` | the "not affiliated" line in §4.1 | off | the author confirms it |
| `accessibilityContact` | contact route in §4.6 accessibility statement | off | the user decides the contact route |

The §4.5 disclaimer and the §4.6 accessibility statement text have no `[DECIDE]` markers in LEGAL.md, so they ship as written, unflagged.

---

## 12. Data-driven images and lightbox (Phase B)

- The image and lightbox components read every image from **one data module** (for example `content/images.ts`). Each entry holds: `id`, `src`, `alt`, `width`, `height`, `credit` (the exact credit line from the article), `licenceHref` (where the article already links one), and an optional `changes` line ("Cropped and converted to WebP"), which is shown as an addition under the credit, as legal §5 asks.
- **No permission or licence status field is rendered publicly.** Permission tracking lives in legal's register, not in the public data. (Orchestrator instruction.)
- A swap for a PERM image means changing **one entry** in that file. Nothing else in the components changes.
- The data module is backend-owned (`content/`). The designer only reads it. Phase B agrees the field names with backend first.
- **Esarhaddon's Prism A and Prism B (ruling f):** no new credit wording and no link changes. Prism A keeps its BM link, and Prism B keeps its worldhistory link, because the fidelity gate requires every original href. The existing shared credit line stays word for word. In the lightbox and in the Credits rows, that same shared credit is shown against each prism. Nothing else is added for them. This supersedes the earlier decision 9.

---

## 11. Decisions (orchestrator, Phase A review and the legal update)

Phase A review (settled earlier):

The open questions from Phase A are settled:

1. **Fraunces stays** as the display face.
2. **Theme control:** three-way (system, light, dark). Stored in `localStorage` only, no cookies.
3. **New visible strings** are approved in principle. Allowlist entries go in `fidelity-allowlist.json` in Phase B. Each entry is an addition only and states why. Exact wording comes from `legal/LEGAL.md`. Placeholders until then.
4. **Equal spacing** in the hero timeline is confirmed as a sequence. The real dates stay as labels.
5. **`id="credits"`** is approved.
6. **Side-stripe borders** on `.citation` and `.citation-card` are removed. The look changes, the text does not.

Legal update (`legal/LEGAL.md` is final):
7. Phase B builds the footer notice, the Credits & Licences section (`id="credits"`), the privacy note and the disclaimer, with legal's exact copy. Each new string goes in `fidelity-allowlist.json`.
8. Credit lines are never truncated or clamped, in the page or in the lightbox.
9. Esarhaddon's Prism A and Prism B each get a credit line, allowlisted, with legal's wording.
10. No per-image licence or permission status is shown publicly. Existing credit lines stay exactly as they are.
11. Theme storage: `localStorage` only on an explicit light or dark pick. Nothing for "system". No cookies.
12. Images and the lightbox are data-driven, so a swap is one entry in one data file.

**Conflicts with `legal/LEGAL.md`: settled by the orchestrator's rulings (see the next list).**

a. **Per-image status in the lightbox.** LEGAL.md §5 (DS line) asks for the licence and permission status to be shown visibly on each image in the lightbox. Decision 10 says not to. The §4.2 Credits page template also lists the licence or "permission requested" wording per row, and its intro says images are marked "permission requested" or "under review". Need a call on whether the Credits page shows permission status.
b. **Theme storage.** LEGAL.md §5 (BE line, PECR reg. 6, §3.2) asks to confirm no `localStorage` is set by the theme code. Decision 11 writes it on an explicit pick. Need legal's confirmation that the explicit-pick rule satisfies §3.2.
c. **Scripture notice (§4.3).** It is in LEGAL.md §5 as a BE task, but it is not in the orchestrator's Phase B list. It also says not to publish the "Used by permission" wording until the NRSVue rights position in §2.2 is confirmed in writing. Need: include it in Phase B, or hold it?
d. **Accessibility statement (§4.6).** Optional in legal, not in the orchestrator's list. Include it?
e. **Placeholders.** The footer notice and some other blocks carry `[DECIDE]` or `[CONFIRM WITH AUTHOR BEFORE USE]`. Confirm the placeholders stay out of production until the user decides.
f. **Prism A link.** Legal row 3 says Prism A's link should go to the photographer's licence, not the BM. Confirm.

**Rulings on a to f (the orchestrator's; these override LEGAL.md where they conflict):**

- **(a)** Decision 10 stands. Credit rows **may** show each image's stated licence, exactly as its credit line gives it (for example "CC BY-NC-SA 4.0"). Permission status ("pending", "requested", "under review") is **never** shown anywhere public.
- **(b)** Decision 11 stands. Storage only on an explicit light or dark pick, under the PECR reg 6(4) strictly-necessary exemption. Nothing for "system". No cookies. The reviewer double-checks.
- **(c)** The scripture notice is built behind a flag, **off by default**. "Used by permission" is not published until the user confirms in writing.
- **(d)** Include a short accessibility statement in the footer or credits area.
- **(e)** Nothing containing `[DECIDE]` or `[CONFIRM]` ships. All user-gated blocks go in one config, `content/legal-flags.ts`, all flags off by default, listed in the status block.
- **(f)** No link changes. Prism A keeps its BM link, Prism B keeps its worldhistory link. The shared credit line stays word for word and is shown against each prism. No new credit wording for them.

Phase B waits for the orchestrator's go.

---

## Status

```
STATUS: in-progress (Phase A complete and accepted. Legal additions and the rulings on a to f are recorded in sections 8, 11, 12 and 13. Phase B waits for the orchestrator's go.)
FILES CHANGED: design/DESIGN.md (new; updated with the orchestrator's decisions, the product context and the legal additions)
CHECKED: contrast ratios for all text pairs (script in the designer scratchpad); 21st.dev finds for TOC, scroll-spy, progress, drawer, lightbox, back-to-top, citation, timeline, tables; current index.html tokens and timeline markup.
NOT DONE: OKLCH conversion (Phase B); 21st ID-to-thumbnail confirmation (Phase B); fidelity-allowlist entries (Phase B); exact credits, footer and privacy wording (waiting on legal/LEGAL.md).
OPEN QUESTIONS: none for Phase A.
```
