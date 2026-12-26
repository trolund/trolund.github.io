import type { CSSProperties } from 'react';
import Image from 'next/image';
import { LuMail, LuPhone } from 'react-icons/lu';
import { MdArrowOutward } from 'react-icons/md';
import FrontBanner from '@/components/front-banner';
import FrontBackDrop from '@/components/home-backdrop';
import HomeNavigation from '@/components/home-navigation';
import ProjectIcon from '@/components/project-icon';
import ContactIllustration from '@/components/contact-illustration';
import { ImmersivePage } from '@/components/site-chrome';
import Container from '@/components/container';
import DateFormatter from '@/components/date-formatter';
import LinkTransition from '@/components/link-transition';
import SocialLinks from '@/components/social-links';
import { contact } from '@/constants/contact';
import { getPublishedEntries } from '@/lib/api';
import { pageMetadata } from '@/lib/metadata';
import home from '../_content/home.json';

export const metadata = pageMetadata(
  '/',
  'Troels Elsvad Lund – Software engineer',
  'Full-stack software engineer in Copenhagen working on airport operations. Explore my projects in WebAssembly, AI and simulation, or read my development notes.',
);

const flightRoute = 'M5 47C36 49 82 8 103 20S94 59 82 43 114 66 180 19';

const heading =
  '[font-family:var(--font-space-grotesk),sans-serif] text-2xl md:text-3xl leading-tight font-semibold tracking-tighter text-balance';
const columns = 'grid gap-4 md:grid-cols-[28%_1fr] md:gap-x-[5%]';
const accent = 'text-[#405991] dark:text-[#adc5ff]';
const contactIcon = `${accent} size-9 shrink-0 rounded-xl bg-blue-500/10 p-2 dark:bg-blue-400/15`;
const link =
  'inline-flex min-h-11 items-center gap-2 text-sm font-bold underline-offset-4 hover:underline';

function SectionHeading({ title, href, label }: { title: string; href: string; label: string }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3">
      <h2 className={heading}>{title}</h2>
      <LinkTransition href={href} className={link}>
        {label} <span aria-hidden>→</span>
      </LinkTransition>
    </div>
  );
}

function IntroText({ title, description }: { title: string; description: string }) {
  return (
    <>
      <p className={heading}>{title}</p>
      <p className="text-content-text/75 mt-3 text-base leading-relaxed text-pretty md:text-lg">
        {description}
      </p>
    </>
  );
}

export default async function Page() {
  const entries = await getPublishedEntries([
    'slug',
    'tags',
    'title',
    'coverImage',
    'readingMinutes',
  ]);
  const latest = entries.filter((entry) => entry.tags?.includes('post')).slice(0, 2);
  const projects: { slug: string; title: string; description: string; icon?: string }[] =
    home.projects.filter(({ slug }) =>
      entries.some((entry) => entry.slug === slug && entry.tags?.includes('project')),
    );

  return (
    <ImmersivePage mainClassName="home-page relative overflow-x-clip">
      <FrontBackDrop />
      <div id="intro" tabIndex={-1} className="relative snap-start">
        <FrontBanner />
      </div>
      <div className="bg-bg/80 relative">
        <Container>
          <HomeNavigation
            work={
              <div className={columns}>
                <div className={`${accent} flex items-center justify-between gap-3 md:block`}>
                  <h2 className={`${heading} md:max-w-[14rem]`}>What I’m working on</h2>
                  <svg
                    className="w-1/3 max-w-56 shrink-0 overflow-visible md:mt-4 md:w-full"
                    style={{ '--flight-path': `path("${flightRoute} L192 11")` } as CSSProperties}
                    viewBox="0 0 224 66"
                    aria-hidden="true"
                    fill="currentColor"
                  >
                    <mask id="flight-trail">
                      <path
                        className="home-trail"
                        d={flightRoute}
                        fill="none"
                        stroke="white"
                        strokeWidth="4"
                        pathLength="1"
                        strokeDasharray="1"
                      />
                    </mask>
                    <path
                      mask="url(#flight-trail)"
                      d={flightRoute}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeDasharray="3 5"
                      strokeLinecap="round"
                    />
                    <circle cx="5" cy="47" r="3" />
                    <path
                      className="home-plane"
                      transform="translate(192 11) rotate(54)"
                      d="M0 -13Q2 -12 2 -8V-3L12 4V6L2 3L1.5 9L5 12V13L0 12L-5 13V12L-1.5 9L-2 3L-12 6V4L-2 -3V-8Q-2 -12 0 -13"
                    />
                  </svg>
                </div>
                <div>
                  <IntroText {...home.work} />
                  <LinkTransition className={`${link} mt-2`} href="/about">
                    About me <MdArrowOutward aria-hidden size={18} />
                  </LinkTransition>
                </div>
              </div>
            }
            projects={
              projects.length > 0 && (
                <div>
                  <SectionHeading title="Selected projects" href="/projects" label="All projects" />
                  <ul className="divide-border-color divide-y">
                    {projects.map(({ slug, icon, title, description }) => (
                      <li key={slug}>
                        <LinkTransition
                          href={`/posts/${slug}`}
                          className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1 py-3 md:grid-cols-[auto_24%_1fr_auto] md:gap-x-6"
                        >
                          <ProjectIcon name={icon} />
                          <h3 className="text-lg font-bold tracking-tight underline-offset-4 group-hover:underline md:text-xl">
                            {title}
                          </h3>
                          <p className="text-content-text/75 col-start-2 text-sm md:col-start-auto md:text-base">
                            {description}
                          </p>
                          <MdArrowOutward
                            aria-hidden
                            className={`${accent} col-start-3 row-span-2 row-start-1 text-xl md:col-start-auto md:row-auto`}
                          />
                        </LinkTransition>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            }
            writing={
              latest.length > 0 && (
                <div>
                  <SectionHeading title="Latest writing" href="/blog" label="All posts" />
                  <ul className="grid gap-7 sm:grid-cols-2">
                    {latest.map(({ slug, coverImage, title, date, readingMinutes }) => (
                      <li key={slug}>
                        <LinkTransition
                          href={`/posts/${slug}`}
                          className="group grid grid-cols-[28%_1fr] items-center gap-x-4 sm:block"
                        >
                          {coverImage && (
                            <div
                              className="bg-bg-color relative row-span-2 aspect-square overflow-clip rounded-xl sm:mb-3 sm:aspect-[2.8] sm:rounded-2xl"
                              style={{ viewTransitionName: `cover-${slug}` }}
                            >
                              <Image
                                src={coverImage}
                                alt=""
                                fill
                                sizes="(max-width: 639px) 28vw, (max-width: 1024px) 50vw, 478px"
                                className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.025]"
                              />
                              <MdArrowOutward
                                aria-hidden
                                className="bg-bg absolute top-3 right-3 hidden size-8 rounded-full p-1.5 sm:block"
                              />
                            </div>
                          )}
                          <div className="text-content-text/75 col-start-2 self-end text-sm">
                            <DateFormatter date={date} readingMinutes={readingMinutes} />
                          </div>
                          <h3 className="col-start-2 mt-1 self-start text-lg leading-tight font-bold tracking-tight text-pretty underline-offset-4 group-hover:underline sm:text-xl md:text-2xl">
                            {title}
                          </h3>
                        </LinkTransition>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            }
            contact={
              <footer className={columns}>
                <div className={`${accent} flex items-center justify-between gap-3 md:block`}>
                  <h2 className={heading}>Contact</h2>
                  <ContactIllustration />
                </div>
                <div className="grid gap-3 text-base font-semibold md:grid-cols-[3fr_2fr] md:self-center md:text-lg">
                  <ul className="grid gap-3">
                    <li className="flex min-h-11 items-center gap-3">
                      <LuPhone aria-hidden className={contactIcon} />
                      {contact.phone}
                    </li>
                    <li className="flex min-h-11 items-center gap-3 wrap-anywhere">
                      <LuMail aria-hidden className={contactIcon} />
                      {contact.email}
                    </li>
                  </ul>
                  <SocialLinks
                    className="gap-x-6 gap-y-3 text-base md:flex-col md:items-start md:text-lg"
                    linkClassName="min-h-11 gap-3 rounded-xl opacity-100 underline-offset-4 hover:underline focus-visible:ring-blue-700 focus-visible:ring-offset-bg dark:focus-visible:ring-blue-300 dark:focus-visible:ring-offset-bg"
                    iconClassName={contactIcon}
                  />
                </div>
              </footer>
            }
          />
        </Container>
      </div>
    </ImmersivePage>
  );
}
