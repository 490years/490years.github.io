'use client';

import { useEffect, useState } from 'react';

type Choice = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'theme';
const CHANGE_EVENT = 'theme-change';
const LABELS: Record<Choice, string> = { system: 'Match system theme', light: 'Light theme', dark: 'Dark theme' };

/** Reads the saved choice. Nothing saved means "system". */
function readChoice(): Choice {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch {
    return 'system';
  }
}

/**
 * Three-way theme control (system, light, dark). Writes to localStorage only when the reader picks
 * light or dark. Picking "system" removes the saved value and writes nothing. No cookies.
 * The initial theme is applied before first paint by the inline script in app/layout.tsx.
 */
export function ThemeToggle() {
  const [choice, setChoice] = useState<Choice>('system');

  useEffect(() => {
    const sync = () => setChoice(readChoice());
    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    return () => window.removeEventListener(CHANGE_EVENT, sync);
  }, []);

  const pick = (next: Choice) => {
    const root = document.documentElement;
    if (next === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', next);
    try {
      if (next === 'system') window.localStorage.removeItem(STORAGE_KEY);
      else window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked. The theme still applies for this visit.
    }
    setChoice(next);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };

  const options: Choice[] = ['system', 'light', 'dark'];

  return (
    <div className="theme-toggle" role="group" aria-label="Colour theme">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className="theme-option"
          aria-pressed={choice === option}
          aria-label={LABELS[option]}
          title={LABELS[option]}
          onClick={() => pick(option)}
        >
          {option === 'system' && (
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="3" y="4" width="18" height="12" rx="2" />
              <path d="M8 20h8M12 16v4" />
            </svg>
          )}
          {option === 'light' && (
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </svg>
          )}
          {option === 'dark' && (
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
            </svg>
          )}
        </button>
      ))}
    </div>
  );
}
