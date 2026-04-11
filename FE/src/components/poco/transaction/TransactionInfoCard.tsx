import { ArrowRightLeft } from "lucide-react";

interface TransactionInfoCardProps {
  accountName: string;
  bankName?: string;
  accountNumber?: string;
  balance: number;
  budgetAmount?: number;
  status?: 'NORMAL' | 'CAUTION' | 'DANGER';
  isPrimary?: boolean;
  onTransfer: () => void;
}

export default function TransactionInfoCard({
  accountName,
  bankName,
  accountNumber,
  balance,
  budgetAmount,
  status = 'NORMAL',
  isPrimary = false,
  onTransfer,
}: TransactionInfoCardProps) {
  const getStatusColor = (s: string) => {
    switch (s) {
      case 'NORMAL': return '#4caf50';
      case 'CAUTION': return '#ffb74d';
      case 'DANGER': return '#ef5350';
      default: return '#4caf50';
    }
  };

  const bgColor = isPrimary ? 'bg-card' : '';
  const textColor = isPrimary ? 'text-foreground' : 'text-white';
  const subTextColor = isPrimary ? 'text-muted-foreground' : 'text-white/70';

  return (
    <div 
      className={`relative overflow-hidden rounded-3xl p-6 mb-8 shadow-md ${bgColor} ${!isPrimary ? 'border-0' : 'border border-border'}`}
      style={!isPrimary ? { backgroundColor: getStatusColor(status) } : {}}
    >
      <div className="flex justify-between items-start mb-6">
        <div>
          <p className={`text-xs font-bold mb-1 ${subTextColor}`}>{bankName} {accountNumber}</p>
          <h1 className={`text-xl font-extrabold ${textColor}`}>{accountName}</h1>
        </div>
        {!isPrimary && (
          <span className="text-[10px] font-bold px-2 py-1 bg-white/20 rounded-full text-white">
            {status}
          </span>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <p className={`text-xs font-bold mb-1 ${subTextColor}`}>현재 잔액</p>
          <p className={`text-2xl font-black ${textColor}`}>
            {balance.toLocaleString()}<span className="text-lg ml-0.5">원</span>
          </p>
        </div>

        {!isPrimary && budgetAmount && (
          <div className="flex justify-between items-end pb-2">
            <div>
              <p className={`text-[10px] font-bold mb-0.5 ${subTextColor}`}>이번 달 예산</p>
              <p className={`text-sm font-bold ${textColor}/90`}>{budgetAmount.toLocaleString()}원</p>
            </div>
            <div className="h-1.5 bg-white/20 flex-1 mx-4 mb-1 rounded-full overflow-hidden">
              <div 
                className="h-full bg-white" 
                style={{ width: `${Math.min((balance / budgetAmount) * 100, 100)}%` }}
              />
            </div>
          </div>
        )}

        <button 
          onClick={onTransfer}
          className={`w-full py-3.5 rounded-2xl flex items-center justify-center gap-2 text-sm font-black transition-all active:scale-[0.98] ${
            isPrimary 
            ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' 
            : 'bg-white text-black shadow-lg shadow-black/10'
          }`}
        >
          <ArrowRightLeft className="w-4 h-4" />
          {isPrimary ? '이체하기' : '주거래 통장으로 이체'}
        </button>
      </div>
    </div>
  );
}
