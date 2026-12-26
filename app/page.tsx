import FrontBanner from '@/components/front-banner';
import FrontBackDrop from '@/components/home-backdrop';
import { ImmersivePage } from '@/components/site-chrome';
import Footer from '@/components/Footer';
import Container from '@/components/container';
import LinkTransition from '@/components/link-transition';
import ReadingList from '@/components/reading-list';
import { getAllPosts } from '@/lib/api';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata(
  '/',
  'Troels Elsvad Lund – Software engineer',
  'Full-stack software engineer in Copenhagen working on airport operations. Explore my projects in WebAssembly, AI and simulation, or read my development notes.',
);

export default async function Page() {
  const posts = await getAllPosts(['slug', 'title', 'date', 'tags', 'readingMinutes']);
  const latest = posts.slice(0, 2);

  return (
    <>
      <ImmersivePage mainClassName="home-page overflow-x-clip">
        <div className="relative snap-start">
          <FrontBanner />
          <FrontBackDrop />
        </div>
        <div className="bg-bg relative">
          <Container className="space-y-16 py-16 md:space-y-24 md:py-24">
            <section className="border-border-color snap-start snap-always rounded-[28px] border bg-linear-to-br from-blue-400/15 to-violet-400/10 p-7 md:p-10">
              <h2 className="mb-4 text-2xl font-semibold tracking-tight">What I’m working on</h2>
              <p className="max-w-3xl text-lg leading-relaxed text-pretty md:text-2xl">
                I build software for airport operations at Copenhagen Optimization. I work across
                the stack, with a particular interest in .NET, React and how systems behave under
                load.
              </p>
              <LinkTransition
                className="mt-6 inline-block text-sm font-semibold hover:underline"
                href="/about"
              >
                About me →
              </LinkTransition>
            </section>
            {latest.length > 0 && (
              <section className="snap-start snap-always">
                <div className="mb-7 flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
                    Latest writing
                  </h2>
                  <LinkTransition
                    href="/blog"
                    className="text-sm font-semibold underline-offset-4 hover:underline"
                  >
                    All posts <span aria-hidden>→</span>
                  </LinkTransition>
                </div>
                <ReadingList entries={latest} />
              </section>
            )}
          </Container>
        </div>
      </ImmersivePage>
      <Footer />
    </>
  );
}
