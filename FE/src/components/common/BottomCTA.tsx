import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface BottomCTAProps {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  variant?: "default" | "outline" | "secondary" | "destructive" | "ghost" | "link";
  className?: string;
}

export default function BottomCTA({
  children,
  onClick,
  disabled = false,
  variant = "default",
  className = "",
}: BottomCTAProps) {
  return (
    <div className={`mt-auto pt-6 pb-2 w-full ${className}`}>
      <Button
        onClick={onClick}
        disabled={disabled}
        variant={variant}
        className="w-full h-14 rounded-2xl text-base font-semibold transition-all active:scale-[0.98]"
      >
        {children}
      </Button>
    </div>
  );
}
