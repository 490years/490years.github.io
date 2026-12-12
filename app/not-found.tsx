import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Page not found',
};

// Shown for any path that does not exist. Styled with the site's own classes in design.css.
export default function NotFound() {
  return (
    <main className="not-found">
      <p className="not-found-code">404</p>
      <h1>This page could not be found.</h1>
      <p>The link may be out of date, or the page may have moved.</p>
      <a className="not-found-home" href="/">
        Back to the article
      </a>
    </main>
  );
}
