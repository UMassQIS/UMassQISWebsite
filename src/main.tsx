import { createRoot, hydrateRoot } from 'react-dom/client';
import { WaveCanvasBackground } from './app/components/WaveCanvasBackground';
import './styles/index.css';

if (import.meta.env.DEV) {
  const { default: App } = await import('./app/App');
  createRoot(document.getElementById('root')!).render(<App />);
} else {
  // Pages, menus, and abstracts work as ordinary HTML. Only the animation
  // needs React in the browser, so no page data is sent a second time.
  const wave = document.querySelector('[data-wave]');
  if (wave) hydrateRoot(wave, <WaveCanvasBackground />);
}

function closeMenus(event: Event) {
  for (const menu of document.querySelectorAll<HTMLDetailsElement>('details[data-menu][open]')) {
    if (event.target instanceof Node && menu.contains(event.target) && event.type !== 'keydown') continue;
    menu.open = false;
    if (event.type === 'keydown') menu.querySelector('summary')?.focus();
  }
}
document.addEventListener('click', closeMenus);
document.addEventListener('focusin', closeMenus);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenus(event);
});
