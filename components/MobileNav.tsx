'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { TOC_ITEMS } from '@/content/toc';
import { TocList } from '@/components/TocList';

type TocItem = (typeof TOC_ITEMS)[number];

/** Page regions made inert while the drawer is open, so focus cannot leave the drawer for the page behind it. */
const PAGE_REGIONS = '.reading-progress, .hero, .layout, .back-to-top';
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Mobile table of contents: a modal bottom sheet (role dialog). While open it moves focus to its close button,
 * traps Tab inside itself, makes the page behind inert, and closes on Esc, the close button, the overlay or a link.
 * Closing by Esc, the close button or the overlay returns focus to the toggle. While closed it is inert, so its
 * links are not in the tab order.
 */
export function MobileNav({ items, children }: { items: readonly TocItem[]; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);

  const closeNav = (returnFocus: boolean) => {
    restoreFocus.current = returnFocus;
    setOpen(false);
  };

  // Body class, page inert, initial focus and focus return. Runs after the commit, so the toggle is focusable.
  useEffect(() => {
    document.body.classList.toggle('nav-open', open);
    const regions = Array.from(document.querySelectorAll<HTMLElement>(PAGE_REGIONS));
    if (open) {
      regions.forEach((el) => el.setAttribute('inert', ''));
      closeRef.current?.focus();
    } else if (restoreFocus.current) {
      toggleRef.current?.focus();
      restoreFocus.current = false;
    }
    return () => {
      document.body.classList.remove('nav-open');
      regions.forEach((el) => el.removeAttribute('inert'));
    };
  }, [open]);

  // Esc closes; Tab cycles inside the drawer only.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeNav(true);
        return;
      }
      const nav = navRef.current;
      if (e.key !== 'Tab' || !nav) return;
      const focusable = Array.from(nav.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;
      const inside = !!active && nav.contains(active);
      if (e.shiftKey && (!inside || active === first)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (!inside || active === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="menu-toggle"
        id="menuToggle"
        ref={toggleRef}
        aria-expanded={open}
        aria-controls="mobileNav"
        aria-label="Open table of contents"
        onClick={() => (open ? closeNav(true) : setOpen(true))}
      >
        <span className="menu-toggle-bars" aria-hidden="true">
          <span></span>
          <span></span>
          <span></span>
        </span>
      </button>
      <div
        className={open ? 'mobile-nav-overlay open' : 'mobile-nav-overlay'}
        id="mobileNavOverlay"
        onClick={() => closeNav(true)}
      />
      <div
        ref={navRef}
        className={open ? 'mobile-nav open' : 'mobile-nav'}
        id="mobileNav"
        role="dialog"
        aria-modal="true"
        aria-label="Contents"
        inert={!open}
        onClick={(e) => {
          if ((e.target as HTMLElement).tagName === 'A') closeNav(false);
        }}
      >
        <nav aria-label="Mobile table of contents">
          <div className="mobile-nav-head">
            <span className="mobile-nav-title">
              Contents
            </span>
            <button
              ref={closeRef}
              type="button"
              className="mobile-nav-close"
              id="mobileNavClose"
              aria-label="Close table of contents"
              onClick={() => closeNav(true)}
            >
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <TocList items={items} />
          {children}
        </nav>
      </div>
    </>
  );
}
