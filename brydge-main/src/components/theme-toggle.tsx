'use client';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import * as React from 'react';

import { Button } from '@/components/ui/button';

export default function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme, systemTheme } = useTheme();

  const current = theme === 'system' ? systemTheme : theme;

  const toggle = React.useCallback(() => {
    setTheme(current === 'dark' ? 'light' : 'dark');
  }, [current, setTheme]);

  return (
    <Button
      variant='outline'
      size='icon'
      aria-label='Toggle theme'
      className={className}
      onClick={toggle}
    >
      <Sun className='h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0' />
      <Moon className='absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100' />
    </Button>
  );
}
