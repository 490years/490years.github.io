import { CREDITS } from '@/content/credits';
import { CREDITS_INTRO, SCRIPTURE_NOTICE_NRSVUE } from '@/content/legal-copy';
import { LEGAL_FLAGS } from '@/content/legal-flags';

/**
 * The Credits & Licences section (LEGAL.md §4.2). One row per image, in article order. Each credit line is
 * the article's own text, word for word. Stated licences show as the credit gives them. Permission status is never shown.
 */
export function CreditsSection() {
  return (
    <section className="section credits" id="credits" aria-label="Credits and licences">
      <h2>Credits &amp; Licences</h2>
      {LEGAL_FLAGS.creditsIntro && <p className="credits-intro">{CREDITS_INTRO}</p>}
      {LEGAL_FLAGS.scriptureNotice && <p className="credits-notice">{SCRIPTURE_NOTICE_NRSVUE}</p>}
      <div className="table-scroll" tabIndex={0}>
        <table className="credits-table">
          <thead>
            <tr>
              <th scope="col">Image</th>
              <th scope="col">Section</th>
              <th scope="col">Credit</th>
            </tr>
          </thead>
          <tbody>
            {CREDITS.map((credit) => (
              <tr key={credit.src}>
                <th scope="row">{credit.title}</th>
                <td>{credit.sections.join(', ')}</td>
                <td>
                  {credit.lines.map((line, i) => (
                    <span className="credit-line" key={i}>
                      {line}
                    </span>
                  ))}
                  {credit.href && (
                    <a
                      className="credit-link"
                      href={credit.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {credit.href.includes('creativecommons.org') ? 'Licence' : 'Source'}
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
