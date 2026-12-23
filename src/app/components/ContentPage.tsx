import type { ReactNode } from 'react';
import { Footer } from './Footer';
import { Header } from './Header';
import { Hero } from './Hero';
import { UMassHeader } from './UMassHeader';

interface ContentPageProps {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
}

export function ContentPage({ title, description, children }: ContentPageProps) {
  return (
    <div className="min-h-screen bg-white">
      <UMassHeader />
      <div className="relative">
        <Header transparent />
        <Hero>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </Hero>
      </div>
      <main>{children}</main>
      <Footer />
    </div>
  );
}
