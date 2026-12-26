import type { BlogPost } from '../types/blogPost';
import DateFormatter from './date-formatter';
import LinkTransition from './link-transition';
import { MdArrowForward } from 'react-icons/md';

export default function ReadingList({ entries }: { entries: BlogPost[] }) {
  return (
    <ul className="divide-border-color border-border-color divide-y border-y">
      {entries.map(({ slug, date, title, readingMinutes }) => (
        <li key={slug}>
          <LinkTransition
            href={`/posts/${slug}`}
            className="group flex items-center justify-between gap-5 py-6"
          >
            <div>
              <p className="text-content-text/70 mb-2 text-sm">
                <DateFormatter date={date} readingMinutes={readingMinutes} />
              </p>
              <h3 className="text-xl font-semibold text-balance group-hover:underline md:text-2xl">
                {title}
              </h3>
            </div>
            <MdArrowForward
              className="shrink-0 text-2xl motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
              aria-hidden
            />
          </LinkTransition>
        </li>
      ))}
    </ul>
  );
}
