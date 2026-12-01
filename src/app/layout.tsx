import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SYLLAVUE – Learn. Speak. Express. | AI English Learning & Certification Platform',
  description:
    'SYLLAVUE is an AI-powered English communication learning and certification platform for English Newbies, Students, and Professionals. Master Speaking, Listening, Reading, and Writing from zero to fluent.',
  keywords: [
    'English Learning',
    'AI English Tutor',
    'English Communication',
    'English Certification',
    'Duolingo Alternative',
    'Speak English Confidently',
    'Campus Placement English',
    'Business English',
  ],
  // Favicon: src/app/favicon.ico (legacy / auto), icon.svg (vector), icon.png (fallback + Android
  // home screen), apple-icon.png (iOS home screen). No default globe icon is used anywhere.
  // Next serves these App Router icon routes as immutable for a year, so bump `?v=` whenever the
  // artwork is regenerated (node scripts/generate-favicon.mjs) to bust browser/CDN caches.
  icons: {
    icon: [
      { url: '/icon.svg?v=1', type: 'image/svg+xml' },
      { url: '/icon.png?v=1', type: 'image/png', sizes: '512x512' },
    ],
    shortcut: ['/favicon.ico'],
    apple: [{ url: '/apple-icon.png?v=1', type: 'image/png', sizes: '180x180' }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="antialiased selection:bg-brand-blue selection:text-white">
        {children}
      </body>
    </html>
  );
}
