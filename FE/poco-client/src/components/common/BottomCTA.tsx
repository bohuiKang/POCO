import type { ReactNode } from "react";

interface BottomCTAProps {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

export default function BottomCTA({
  children,
  onClick,
  disabled = false,
  className = "",
}: BottomCTAProps) {
  return (
    <div className={`mt-auto pt-6 pb-2 w-full ${className}`}>
      <button
        onClick={onClick}
        disabled={disabled}
        className="w-full h-14 rounded-xl text-base transition-all active:scale-[0.98] bg-slate-900 text-white shadow-lg shadow-slate-900/10 hover:bg-slate-800 disabled:opacity-50 disabled:pointer-events-none"
      >
        {children}
      </button>
    </div>
  );
}
