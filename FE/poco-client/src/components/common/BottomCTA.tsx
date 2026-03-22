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
    <div className="mt-auto pt-6 pb-2 w-full">
      <button
        onClick={onClick}
        disabled={disabled}
        className={`w-full h-14 rounded-xl text-base transition-all active:scale-[0.98] shadow-lg disabled:opacity-50 disabled:pointer-events-none font-semibold ${
          className ||
          "bg-primary text-white shadow-primary/20 hover:bg-primary/90"
        }`}
      >
        {children}
      </button>
    </div>
  );
}
