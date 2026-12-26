import DateFormatter from './date-formatter';
import LinkTransition from './link-transition';
import { Author } from '../types/blogPost';
import { TechnologyBadges } from './ship';
import Image from 'next/image';

interface HeroPostProps {
  title: string;
  coverImage: string;
  date: Date;
  readingMinutes?: number;
  excerpt?: string;
  author: Author;
  slug: string;
  tags?: string[];
  technologies?: string[];
  className?: string;
}

export default function HeroPost({
  title,
  coverImage,
  date,
  readingMinutes,
  excerpt,
  slug,
  className,
  technologies,
}: HeroPostProps) {
  return (
    <section className={className}>
      <article className="scroll-reveal border-border-color hover:shadow-custom-low group relative overflow-hidden rounded-[28px] border bg-(--bg) transition-[transform,translate,box-shadow] duration-300 hover:-translate-y-1">
        <div className="grid gap-0 lg:grid-cols-[1.1fr_1fr] lg:items-stretch">
          <div
            className="relative aspect-21/9 w-full overflow-hidden bg-(--bg-color)"
            style={{ viewTransitionName: `cover-${slug}` }}
          >
            <Image
              src={coverImage}
              alt="Cover image"
              fill
              className="object-cover transition duration-500 group-hover:scale-[1.015]"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          </div>
          <div className="flex h-full flex-col gap-5 p-7">
            <div className="text-content-text flex flex-wrap items-center justify-between gap-2 text-[0.68rem] tracking-[0.18em] uppercase opacity-60">
              <DateFormatter date={date} readingMinutes={readingMinutes} />
              <span>Featured</span>
            </div>
            <h2 className="text-content-text text-3xl leading-tight font-semibold md:text-5xl">
              {title}
            </h2>
            <p className="text-content-text text-base leading-relaxed opacity-80 md:text-lg">
              {excerpt}
            </p>
            <TechnologyBadges technologies={technologies} />
            <div className="text-content-text mt-auto flex items-center justify-between text-sm font-semibold opacity-80">
              <span>Read story</span>
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </div>
          </div>
        </div>
        <LinkTransition
          href={`/posts/${slug}`}
          aria-label={title}
          className="absolute inset-0 focus-visible:ring-2 focus-visible:ring-blue-500/40 focus-visible:outline-hidden"
        />
      </article>
    </section>
  );
}
