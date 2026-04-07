import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'NeuroCode AI',
  description: 'Full-stack AI coding assistant with multi-agent orchestration',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-neuro-dark text-white">
        {children}
      </body>
    </html>
  );
}

