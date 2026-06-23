import { Moon, Sun } from 'lucide-react';
import { useUiStore } from '../../store/ui.store';
import { Button } from './Button';

export const ThemeToggle = () => {
  const theme = useUiStore((s) => s.theme);
  const toggle = useUiStore((s) => s.toggleTheme);
  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme">
      {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </Button>
  );
};
