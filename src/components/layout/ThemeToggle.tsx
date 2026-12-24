import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { isDark, setDark } from '@/lib/theme';

export function ThemeToggle() {
  const [dark, setDarkState] = useState(isDark);
  const label = dark ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      onClick={() => {
        setDark(!dark);
        setDarkState(!dark);
      }}
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
}
