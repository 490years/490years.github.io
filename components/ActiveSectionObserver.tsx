'use client';

import { useEffect } from 'react';

/**
 * Highlights the table-of-contents link for the section in view (adds `.active`).
 * Port of the original IntersectionObserver script. It runs after hydration, when the TOC and sections exist.
 */
export function ActiveSectionObserver() {
  useEffect(() => {
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.toc a, .mobile-nav a'));
    if (!('IntersectionObserver' in window) || !links.length) return;

    const map: Record<string, HTMLAnchorElement[]> = {};
    links.forEach((a) => {
      const id = (a.getAttribute('href') ?? '').slice(1);
      if (!document.getElementById(id)) return;
      (map[id] ??= []).push(a);
    });

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const group = map[entry.target.id];
          if (!group) return;
          if (entry.isIntersecting) {
            links.forEach((l) => l.classList.remove('active'));
            group.forEach((l) => l.classList.add('active'));
          }
        });
      },
      { rootMargin: '-15% 0px -70% 0px', threshold: 0 }
    );

    Object.keys(map).forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });

    return () => obs.disconnect();
  }, []);

  return null;
}
