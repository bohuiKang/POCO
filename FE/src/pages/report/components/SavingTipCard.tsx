import { Sparkles } from "lucide-react";

interface SavingTipCardProps {
  insightText: string;
}

export default function SavingTipCard({ insightText }: SavingTipCardProps) {
  if (!insightText) return null;
  
  return (
    <div className="mx-6 mb-8 mt-2">
      <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4 flex items-start gap-4">
        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4 text-primary" />
        </div>
        <div className="flex-1 pt-1">
          <h3 className="text-sm font-bold text-primary mb-1">이번 달 절약 인사이트</h3>
          <p className="text-sm font-medium text-foreground leading-snug">{insightText}</p>
        </div>
      </div>
    </div>
  );
}
