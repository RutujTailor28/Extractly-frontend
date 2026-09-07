import type { Metadata } from 'next';
import './globals.css';
import { AppLayoutWrapper } from '../components/layout/AppLayoutWrapper';

export const metadata: Metadata = {
  title: 'Extractly — Invoice & Receipt Processing Workspace',
  description:
    'Invoice & receipt processing workspace with automated extraction, validation rules, and human review queue.',
  openGraph: {
    title: 'Extractly — Invoice & Receipt Processing Workspace',
    description:
      'Invoice & receipt processing workspace with automated extraction, validation rules, and human review queue.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AppLayoutWrapper>{children}</AppLayoutWrapper>
      </body>
    </html>
  );
}
