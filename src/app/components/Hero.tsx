import type { ReactNode } from 'react';
import { WaveCanvasBackground } from './WaveCanvasBackground';

export function Hero({ children }: { children: ReactNode }) {
  return (
    <section className="hero">
      <div data-wave=""><WaveCanvasBackground /></div>
      <div className="copy relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-12 sm:pt-36 md:pt-44 md:pb-16">
        <div className="max-w-3xl">{children}</div>
      </div>
    </section>
  );
}
