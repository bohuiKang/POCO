interface AccountCardProps {
  bankName: string;
  accountName: string;
  accountNumberMasked: string;
  balance: number;
  isPrimary: boolean;
  actionLabel?: string;
  onClick?: () => void;
  onActionClick?: () => void;
}

export const AccountCard = ({
  bankName,
  accountName,
  accountNumberMasked,
  balance,
  isPrimary,
  actionLabel,
  onClick,
  onActionClick,
}: AccountCardProps) => {
  return (
    <div 
      className={`p-5 rounded-3xl ${isPrimary ? 'bg-[var(--toss-blue)] text-white' : 'bg-white border border-slate-100'}`}
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className={`text-xs opacity-80 mb-1`}>{bankName} {accountNumberMasked}</p>
          <p className={`text-sm font-medium ${isPrimary ? 'text-white' : 'text-slate-600'}`}>{accountName}</p>
        </div>
        {isPrimary && <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">주계좌</span>}
      </div>
      
      <div className="flex justify-between items-end">
        <p className="text-2xl font-bold">{balance.toLocaleString()}원</p>
        {actionLabel && (
          <button 
            onClick={(e) => { e.stopPropagation(); onActionClick?.(); }}
            className={`px-3 py-1.5 rounded-xl text-sm font-medium ${isPrimary ? 'bg-white/20 hover:bg-white/30' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'} transition-colors`}
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
};
