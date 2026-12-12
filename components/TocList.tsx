import type { TOC_ITEMS } from '@/content/toc';

type TocItem = (typeof TOC_ITEMS)[number];

/** The table of contents list. Used by both the desktop sidebar and the mobile drawer. */
export function TocList({ items }: { items: readonly TocItem[] }) {
  return (
    <ol>
      {items.map((item) => (
        <li key={item.href}>
          <a href={item.href}>{item.label}</a>
        </li>
      ))}
    </ol>
  );
}
