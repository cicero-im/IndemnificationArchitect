'use client';

import './globals.css';
import { Inter, Crimson_Pro } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const crimsonPro = Crimson_Pro({
  subsets: ['latin'],
  variable: '--font-crimson',
  display: 'swap',
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <title>Indemnification Architect</title>
        <meta
          name="description"
          content="Parametric indemnification clause drafting and analysis tool"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body
        className={`${inter.variable} ${crimsonPro.variable} font-sans antialiased bg-surface-900 text-surface-50 min-h-screen`}
      >
        {children}
        <footer className="fixed bottom-0 left-0 right-0 bg-surface-900/90 backdrop-blur-sm border-t border-surface-700 py-2 px-4 text-center text-xs text-surface-400">
          This tool generates draft language for informational and educational
          purposes. Output should be reviewed by qualified legal counsel.
        </footer>
      </body>
    </html>
  );
}
