import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Relay | Autonomous Enterprise Failed-Payment Recovery',
  description: 'AI-powered revenue recovery — identify payment failures, predict recovery opportunities, and automatically recover lost ARR.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&amp;family=Source+Serif+4:ital,wght@0,400;0,600;1,400;1,600&amp;display=swap"
        />
      </head>
      <body className="antialiased" suppressHydrationWarning>{children}</body>
    </html>
  );
}

