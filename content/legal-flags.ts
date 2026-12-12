// User-gated legal blocks. Every flag is OFF by default (ruling e: nothing containing [DECIDE] or [CONFIRM] ships).
// A block renders only when its flag is switched on, and only after the user has made the decision.
// Copy comes from legal/LEGAL.md (section numbers below). Each rendered string is listed in fidelity-allowlist.json.

export type AuthorLicence = 'CC BY-NC-SA 4.0' | 'All rights reserved';

export type LegalFlags = {
  /** LEGAL.md §4.3: scripture copyright notice on the Credits page. Only after the NRSV rights position is confirmed in writing. */
  scriptureNotice: boolean;
  /** LEGAL.md §4.2-final: the Credits intro and entry format. On, with the final text from legal. */
  creditsIntro: boolean;
  /** LEGAL.md §4.4-final: the privacy note, shown in the page notices (no separate page). On, with the final text from legal. */
  privacyNote: boolean;
  /** LEGAL.md §4.4: the contact sentence for the privacy note. Set to the contact route, or to null. */
  privacyContact: string | null;
  /** LEGAL.md §4.1: the author's text licence. Set to the decided licence, or null to omit the sentence. */
  authorLicence: AuthorLicence | null;
  /** LEGAL.md §4.1: the "not affiliated with any church, university or museum" sentence. Only after the author confirms it. */
  affiliationLine: boolean;
  /** LEGAL.md §4.6: the contact sentence in the accessibility statement. Set to the contact route, or to null. */
  accessibilityContact: string | null;
};

export const LEGAL_FLAGS: LegalFlags = {
  scriptureNotice: false,
  creditsIntro: true,
  privacyNote: true,
  privacyContact: null,
  authorLicence: null,
  affiliationLine: false,
  accessibilityContact: null,
};
