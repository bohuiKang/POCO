import { ReactNode } from 'react';

interface MobileFrameProps {
  children: ReactNode;
}

export function MobileFrame({ children }: MobileFrameProps) {
  return (
    <div className="min-h-screen bg-[var(--toss-gray-100)] flex items-center justify-center p-4">
      <div className="w-full max-w-[375px] h-[812px] bg-white rounded-[40px] shadow-xl overflow-hidden relative border border-[var(--toss-gray-200)]">
        <div className="h-full overflow-y-auto scrollbar-hide relative">
          {children}
        </div>
      </div>
    </div>
  );
}
