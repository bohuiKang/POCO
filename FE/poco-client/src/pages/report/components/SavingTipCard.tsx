import pocoLogo from "@/assets/POCO_logo.png";

interface SavingTipCardProps {
  insightText: string;
}

export default function SavingTipCard({ insightText }: SavingTipCardProps) {
  if (!insightText) return null;

  return (
    <div className="mb-4 mx-6 px-0 py-4 border-t border-b border-slate-200 flex items-start gap-3">
      <img src={pocoLogo} alt="Poco Logo" className="w-5 h-5 shrink-0 mt-0.5" />
      <p className="text-[13px] font-medium text-foreground leading-relaxed">
        {insightText}
      </p>
    </div>
  );
}
