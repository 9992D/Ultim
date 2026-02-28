import type { ReactNode } from 'react';
import { TopBar } from './TopBar';

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="h-screen flex flex-col bg-bg">
      <TopBar />
      <main className="flex-1 relative overflow-hidden">
        {children}
      </main>
    </div>
  );
}
