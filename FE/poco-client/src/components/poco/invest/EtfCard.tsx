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
      className="px-4 py-3.5 hover:bg-slate-50 outline-none focus:outline-none active:scale-[0.98] transition-colors flex flex-col justify-center cursor-pointer"
      onClick={() => navigate(PATHS.INVEST.DETAIL(etf.ticker), { state: { etf } })}
    >
      <div className="w-full min-w-0">
        <p className="text-sm font-bold text-foreground truncate">{etf.productName}</p>
        <p className="text-[11px] font-semibold text-slate-400 mt-0.5 uppercase tracking-widest truncate">
          {etf.ticker}
        </p>
      </div>
    </div>
  );
}
