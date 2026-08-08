import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'XAI-RainCast | Global Rainfall Decision Intelligence',
  description: 'Enterprise Explainable AI Platform for Severe Weather & Precipitation Risk',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-space-black text-slate-100 antialiased h-screen w-screen overflow-hidden">
        {children}
      </body>
    </html>
  );
}