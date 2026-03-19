import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@/router/paths";
import type { Account } from "@/services/accountService";
import TransferModal from "./TransferModal";

interface MainAccountSectionProps {
  account: Account | undefined;
}

export default function MainAccountSection({ account }: MainAccountSectionProps) {
  const navigate = useNavigate();
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);

  if (!account) return null;

  return (
    <>
      <div className="bg-primary rounded-3xl p-6 text-primary-foreground shadow-vitality hover:shadow-vitality-hover transition-shadow duration-300 relative overflow-hidden shrink-0">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
        <div className="flex justify-between items-start mb-1 relative z-10">
          <p className="typo-caption text-primary-foreground/80">{account.accountName}</p>
          <p className="text-[10px] font-medium text-primary-foreground/60">{account.bankName} {account.accountNumberMasked}</p>
        </div>
        <p className="typo-amount text-primary-foreground mb-5 relative z-10">{account.balance.toLocaleString()}원</p>
        <div className="flex gap-3 relative z-10">
          <button 
            onClick={() => navigate(PATHS.TRANSACTION)} 
            className="flex-1 py-3 bg-white/20 hover:bg-white/30 transition-colors rounded-[14px] text-sm font-semibold"
          >
            거래내역
          </button>
          <button 
            onClick={() => setIsTransferModalOpen(true)}
            className="flex-1 py-3 bg-white/20 hover:bg-white/30 transition-colors rounded-[14px] text-sm font-semibold"
          >
            이체하기
          </button>
        </div>
      </div>

      <TransferModal 
        isOpen={isTransferModalOpen} 
        onClose={() => setIsTransferModalOpen(false)} 
        balance={account.balance}
      />
    </>
  );
}
