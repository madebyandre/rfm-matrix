import { useEffect } from 'react';
import { Button } from '../components/Button';
import { chooseTheme, loadTheme, useTheme } from './theme';

/** Named after what pressing it gives: "Dark" on a light page. */
export function ThemeToggle() {
  const theme = useTheme();
  const other = theme === 'dark' ? 'light' : 'dark';
  useEffect(() => void loadTheme(), []);
  return (
    <Button
      variant="quiet"
      className="h-auto text-small"
      aria-label={other === 'dark' ? 'Dark theme' : 'Light theme'}
      onClick={() => chooseTheme(other)}
    >
      {other === 'dark' ? 'Dark' : 'Light'}
    </Button>
  );
}
