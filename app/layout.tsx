import '@/styles/index.css';
import Toast from '@/components/toast';
import { ReactNode, StrictMode, Suspense } from 'react';
import ClientInit from './client-init';
import { NavigationProgress } from '@/components/navigation-progress';
import { ThemeProvider } from 'next-themes';
import { Metadata } from 'next';
import { siteUrl } from '@/lib/metadata';
import { TITLE } from '@/lib/constants';
import { Manrope, Space_Grotesk } from 'next/font/google';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: TITLE,
  applicationName: TITLE,
  referrer: 'strict-origin-when-cross-origin',
  icons: {
    icon: [
      { url: '/icons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
  other: {
    'google-site-verification': 'fK40wZmELLwBjymUVMTij0LHyohVxm-xrNj4T7mPzaU',
  },
};

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html suppressHydrationWarning lang="en" data-scroll-behavior="smooth">
      <head>
        {/* Prerender likely-next pages on hover/pointer-down — Chrome 121+, silent fallback */}
        <script
          type="speculationrules"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              prerender: [
                {
                  eagerness: 'moderate',
                  where: { href_matches: ['/', '/about', '/projects', '/blog', '/posts/*'] },
                },
              ],
            }),
          }}
        />
      </head>
      <body className={`${manrope.variable} ${spaceGrotesk.variable}`}>
        <a
          href="#main-content"
          className="focus:bg-content-text focus:text-text sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-100 focus:rounded-full focus:px-4 focus:py-2"
        >
          Skip to main content
        </a>
        <ThemeProvider enableSystem={true}>
          <StrictMode>
            {children}
            <NavigationProgress />
            <Suspense fallback={null}>
              <ClientInit />
            </Suspense>
            <Toast />
          </StrictMode>
        </ThemeProvider>
      </body>
    </html>
  );
}
