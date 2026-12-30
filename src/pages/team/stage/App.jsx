import { useEffect } from 'react';
import { Phone } from './components/Phone.jsx';
import { ThemeRoot } from './components/ThemeRoot.jsx';
import { useFillScreen } from './hooks/useFillScreen.js';
import { start } from './start.js';

export function App() {
  useFillScreen();
  useEffect(() => {
    start();
  }, []);
  return (
    <ThemeRoot>
      <Phone />
    </ThemeRoot>
  );
}
