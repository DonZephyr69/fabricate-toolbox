import type { Metadata } from 'next';
import Link from 'next/link';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FabricateToolbox — Digital Fabrication & 3D Printing Utilities',
  description: 'Free client-side calculators, unit converters, and scale factors for FDM/SLA 3D printing and CAD modeling.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased min-h-screen flex flex-col">
        <header className="border-b bg-white">
          <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="font-bold text-xl text-slate-900 tracking-tight">
              Fabricate<span className="text-indigo-600">Toolbox</span>
            </Link>
            <span className="text-xs bg-indigo-50 text-indigo-700 font-semibold px-2.5 py-1 rounded-full border border-indigo-200">
              100% Free & Client-Side
            </span>
          </div>
        </header>
        <div className="flex-1">{children}</div>
        <footer className="border-t bg-white mt-16 py-8 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} FabricateToolbox. All physical calculations derived from standard material specs.
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
