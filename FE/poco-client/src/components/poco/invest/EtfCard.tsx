import type { EtfProduct } from '@/services/investService';
import { useNavigate } from 'react-router-dom';
import { PATHS } from '@/router/paths';

interface EtfCardProps {
  etf: EtfProduct;
}

export function EtfCard({ etf }: EtfCardProps) {
  const navigate = useNavigate();

  return (
    <div
      className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex flex-col gap-2 cursor-pointer active:scale-[0.98] transition-transform"
      onClick={() => navigate(PATHS.INVEST.DETAIL(etf.ticker), { state: { etf } })}
    >
      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest truncate">
        {etf.ticker}
      </p>
      <p className="text-sm font-semibold text-foreground leading-snug line-clamp-2">
        {etf.productName}
      </p>
    </div>
  );
}
