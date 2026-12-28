import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// After a new version is published, a page that is still open may ask for a file that is gone. Reload it once to get the new one.
window.addEventListener('vite:preloadError', () => {
  if (Date.now() - Number(sessionStorage.getItem('orc-reloaded') ?? 0) < 60_000) return;
  sessionStorage.setItem('orc-reloaded', `${Date.now()}`);
  window.location.reload();
});

createRoot(document.getElementById("root")!).render(<App />);
