import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Story Generator',
  description: 'A magical story generator for kids!',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
