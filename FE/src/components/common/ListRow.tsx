import { ChevronRight } from "lucide-react";

interface ListRowProps {
  title: string;
  onClick: () => void;
  className?: string; // e.g. text-red-500
}

export const ListRow = ({ title, onClick, className = "" }: ListRowProps) => {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between px-6 py-4 border-b border-slate-50 hover:bg-slate-50 transition-colors"
    >
      <span className={`text-base font-medium text-slate-800 ${className}`}>{title}</span>
      <ChevronRight className="w-5 h-5 text-slate-300" />
    </button>
  );
};
