import { Sparkles } from "lucide-react";

interface SavingTipCardProps {
  insightText: string;
}

export default function SavingTipCard({ insightText }: SavingTipCardProps) {
  if (!insightText) return null;

  return (
    <div className="mb-4 mx-6 px-0 py-4 border-t border-b border-slate-200 flex items-start gap-3">
      <Sparkles className="w-4 h-4 text-primary shrink-0 mt-0.5" />
      <p className="text-[13px] font-medium text-foreground leading-relaxed">
        {insightText}
      </p>
    </div>
  );
}
