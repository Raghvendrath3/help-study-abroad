import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import MUIThemeProvider from '@/components/MUIThemeProvider';
import AuthProvider from '@/components/AuthProvider';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'Frontend Assessment',
  description: 'Next.js + MUI + Zustand Application',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      {/* suppressHydrationWarning prevents false hydration warnings
          caused by browser extensions that modify the DOM before React hydrates */}
      <body className={inter.variable} suppressHydrationWarning>
        <AuthProvider>
          <MUIThemeProvider>
            {children}
          </MUIThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
