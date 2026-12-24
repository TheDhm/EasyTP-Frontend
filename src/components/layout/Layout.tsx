import type { ReactNode } from 'react';
import { Header } from './Header';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-svh">
      <Header />
      <main className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">{children}</main>
    </div>
  );
}
