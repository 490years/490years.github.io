// Legal copy, pasted from legal/LEGAL.md without rewording. Each sentence is kept as a separate string,
// so a block can be switched on or off by its flag in content/legal-flags.ts.
// Section numbers refer to legal/LEGAL.md.

/** §4.1 footer notice, sentence by sentence. The bracketed parts are gated by flags and are not rendered when off. */
export const FOOTER_NOTICE = {
  intro: "This article is written by a pseudonymous author. It is a personal, non-commercial work.",
  /** "[CONFIRM WITH AUTHOR BEFORE USE: it is not affiliated with any church, university or museum.]" (flag: affiliationLine) */
  affiliation: "It is not affiliated with any church, university or museum.",
  opinions:
    "Opinions in the article are the author's own. Historical and scriptural claims are presented with the sources cited in the text, and readers should check them. Images are credited where they appear and in the Credits & Licences page.",
  /** "The author's text is licensed under [DECIDE: ...]." (flag: authorLicence) */
  licence: "The author's text is licensed under",
  outro:
    "Some images and quotations carry their own licences: see the Credits & Licences page. This site has no advertising, no analytics and no tracking cookies.",
} as const;

/** §4.2-final Credits intro (flag creditsIntro). Pasted as is from legal/LEGAL.md. */
export const CREDITS_INTRO =
  "Every image on this site is credited where it appears. This page lists each image with its credit, the licence that applies, and the source link where one is given.";

/** §4.3 scripture copyright notice, NRSVue (flag: scriptureNotice). */
export const SCRIPTURE_NOTICE_NRSVUE =
  "Scripture quotations are taken from the New Revised Standard Version Updated Edition. Copyright © 2021 National Council of the Churches of Christ in the United States of America. Used by permission. All rights reserved worldwide.";

/** §4.4-final privacy note (flag: privacyNote). One string per paragraph, pasted as is from legal/LEGAL.md. */
export const PRIVACY_NOTE = [
  "This site does not use analytics, advertising or tracking, and it sets no cookies.",
  "Theme: the site has a light and dark theme. If you choose light or dark, the site saves that choice in your browser's local storage, under the name \"theme\", so it is remembered on your next visit. If you leave the setting on \"system\", nothing is saved and the site follows your device's setting. You can remove the saved choice at any time by choosing \"system\" in the theme control, or by clearing this site's data in your browser.",
  "Fonts are served from this site. No font request goes to a third party.",
  "This site is hosted on GitHub Pages. When you visit, GitHub's servers may record your IP address and the pages you request, for the operation and security of the service. Those records are held by GitHub under its own privacy statement.",
] as const;
export const PRIVACY_CONTACT_PREFIX = "Questions about this note can be sent to";

/** §4.5 disclaimer. No [DECIDE] markers, so it ships as written. */
export const DISCLAIMER =
  "This article is a personal study by a pseudonymous author. It combines scripture, ancient sources and historical scholarship to argue for a conclusion of faith. It is not a statement by any church, academic institution or museum. Readers should weigh the evidence, consult the sources, and form their own view.";

/** §4.6 accessibility statement. The middle sentence is gated by accessibilityContact. */
export const ACCESSIBILITY_STATEMENT = {
  aim: "This site aims to meet WCAG 2.2 Level AA.",
  contactPrefix: "If you find something that is hard to use or read, please tell the author",
  images:
    "Images include descriptive text; the credits for each image are listed on the Credits & Licences page.",
} as const;
