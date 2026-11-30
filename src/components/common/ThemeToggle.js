'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Dark/Light mode বদলানোর বোতাম
export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Server ও browser-এর প্রথম render মেলাতে এই guard
  useEffect(() => {
    // Hydration guard: server and first client render must match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const isDark = theme === 'dark';

  return (
    <Button
      variant="ghost"
      size="icon"
      className="rounded-full"
      aria-label="Toggle dark mode"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      {mounted && (isDark ? <Sun className="h-5 w-5 text-accent" /> : <Moon className="h-5 w-5" />)}
    </Button>
  );
}