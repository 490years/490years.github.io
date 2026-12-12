import { Article } from '@/content/article';
import { Footer } from '@/content/footer';
import { Hero } from '@/content/hero';
import { TOC_ITEMS } from '@/content/toc';
import { ActiveSectionObserver } from '@/components/ActiveSectionObserver';
import { BackToTop } from '@/components/BackToTop';
import { HeadingAnchors } from '@/components/HeadingAnchors';
import { Lightbox } from '@/components/Lightbox';
import { MobileNav } from '@/components/MobileNav';
import { ReadingProgress } from '@/components/ReadingProgress';
import { ReadingTime } from '@/components/ReadingTime';
import { ThemeToggle } from '@/components/ThemeToggle';
import { TocList } from '@/components/TocList';
import { CreditsSection } from '@/components/legal/CreditsSection';
import { LegalNotices } from '@/components/legal/LegalNotices';
import { readingMinutes } from '@/lib/reading-time';

export default function Page() {
  return (
    <>
      <ReadingProgress />
      <MobileNav items={TOC_ITEMS}>
        <ThemeToggle />
      </MobileNav>
      <Hero />
      <div className="layout">
        <nav className="toc" aria-label="Table of contents">
          <TocList items={TOC_ITEMS} />
          <ThemeToggle />
        </nav>
        <main>
          <ReadingTime minutes={readingMinutes()} />
          <Article />
          <Footer />
          <CreditsSection />
          <LegalNotices />
        </main>
      </div>
      <ActiveSectionObserver />
      <HeadingAnchors />
      <Lightbox />
      <BackToTop />
    </>
  );
}
