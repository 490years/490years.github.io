import {
  ACCESSIBILITY_STATEMENT,
  DISCLAIMER,
  FOOTER_NOTICE,
  PRIVACY_CONTACT_PREFIX,
  PRIVACY_NOTE,
} from '@/content/legal-copy';
import { LEGAL_FLAGS } from '@/content/legal-flags';

/** The footer notice (§4.1). Each sentence is added only when its flag allows it, so no [DECIDE] or [CONFIRM] text ships. */
function footerNoticeText(): string {
  const { affiliationLine, authorLicence } = LEGAL_FLAGS;
  return [
    FOOTER_NOTICE.intro,
    affiliationLine ? FOOTER_NOTICE.affiliation : null,
    FOOTER_NOTICE.opinions,
    authorLicence ? `${FOOTER_NOTICE.licence} ${authorLicence}.` : null,
    FOOTER_NOTICE.outro,
  ]
    .filter((part): part is string => Boolean(part))
    .join(' ');
}

/** The accessibility statement (§4.6). */
function accessibilityText(): string {
  const { accessibilityContact } = LEGAL_FLAGS;
  return [
    ACCESSIBILITY_STATEMENT.aim,
    accessibilityContact ? `${ACCESSIBILITY_STATEMENT.contactPrefix} ${accessibilityContact}.` : null,
    ACCESSIBILITY_STATEMENT.images,
  ]
    .filter((part): part is string => Boolean(part))
    .join(' ');
}

/** The privacy note (§4.4-final), one paragraph per string. The contact paragraph is added only when privacyContact is set. */
function privacyParagraphs(): string[] {
  const { privacyContact } = LEGAL_FLAGS;
  return [...PRIVACY_NOTE, ...(privacyContact ? [`${PRIVACY_CONTACT_PREFIX} ${privacyContact}.`] : [])];
}

/** Notices shown below the footer: footer notice, disclaimer, accessibility statement, and the privacy note when its flag is on. */
export function LegalNotices() {
  return (
    <section className="legal-notices" aria-label="Site notices">
      <p className="legal-notice">{footerNoticeText()}</p>

      <div className="legal-block">
        <p className="legal-heading">Disclaimer</p>
        <p className="legal-notice">{DISCLAIMER}</p>
      </div>

      <div className="legal-block">
        <p className="legal-heading">Accessibility</p>
        <p className="legal-notice">{accessibilityText()}</p>
      </div>

      {LEGAL_FLAGS.privacyNote && (
        <div className="legal-block">
          <p className="legal-heading">Privacy</p>
          {privacyParagraphs().map((paragraph) => (
            <p className="legal-notice" key={paragraph}>
              {paragraph}
            </p>
          ))}
        </div>
      )}
    </section>
  );
}
