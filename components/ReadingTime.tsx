/** "N min read" under the article heading. The number is computed at build time (lib/reading-time.ts). */
export function ReadingTime({ minutes }: { minutes: number }) {
  return <p className="reading-time">{`${minutes} min read`}</p>;
}
