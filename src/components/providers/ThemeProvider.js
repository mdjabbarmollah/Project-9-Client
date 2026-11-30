'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';

// Light/Dark mode পুরো অ্যাপে কাজ করবে
export default function ThemeProvider({ children }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      {children}
    </NextThemesProvider>
  );
}