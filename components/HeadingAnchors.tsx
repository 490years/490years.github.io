'use client';

import { useEffect } from 'react';

const SVG_NS = 'http://www.w3.org/2000/svg';
const LINK_PATHS = [
  'M10 13a5 5 0 0 0 7.1 0l3-3a5 5 0 0 0-7.1-7.1l-1.2 1.2',
  'M14 11a5 5 0 0 0-7.1 0l-3 3a5 5 0 0 0 7.1 7.1l1.2-1.2',
];

/** The link icon, built with DOM calls only. */
function linkIcon(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  for (const d of LINK_PATHS) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
  }
  return svg;
}

/**
 * Adds a "copy link" control to each section heading. It copies the section's own URL (the existing anchor ID),
 * and it does nothing without JavaScript: the control is added after hydration, so it is not in the static HTML.
 */
export function HeadingAnchors() {
  useEffect(() => {
    const cleanups: Array<() => void> = [];

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
    let hideTimer = 0;
    const showToast = (message: string) => {
      toast.textContent = message;
      toast.classList.add('is-visible');
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2200);
    };
    cleanups.push(() => {
      window.clearTimeout(hideTimer);
      toast.remove();
    });

    document.querySelectorAll<HTMLElement>('main section[id]').forEach((section) => {
      const heading = section.querySelector<HTMLElement>(':scope > h2') ?? section.querySelector<HTMLElement>('h2');
      if (!heading || heading.querySelector('.heading-anchor')) return;

      const id = section.id;
      const link = document.createElement('a');
      link.className = 'heading-anchor';
      link.href = `#${id}`;
      link.setAttribute('aria-label', 'Copy link to this section');
      link.appendChild(linkIcon());

      const onClick = (event: MouseEvent) => {
        event.preventDefault();
        const url = `${window.location.origin}${window.location.pathname}#${id}`;
        const copied = navigator.clipboard?.writeText(url);
        if (copied) copied.then(() => showToast('Link copied'), () => showToast('Copy failed'));
        else showToast('Copy failed');
      };
      link.addEventListener('click', onClick);
      heading.appendChild(link);
      cleanups.push(() => {
        link.removeEventListener('click', onClick);
        link.remove();
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return null;
}
