import { useState } from "react";
import { X } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";
import { useAccountStore } from "@/store/useAccountStore";

interface TransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  balance: number;
}

export default function TransferModal({ isOpen, onClose, balance }: TransferModalProps) {
  const { budgets } = useAccountStore();
  const [amount, setAmount] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  if (!isOpen) return null;

  const handleTransfer = () => {
    if (!amount || !selectedCategory) {
      alert("보낼 금액과 대상을 선택해주세요.");
      return;
    }
    const transferAmount = Number(amount);
    if (transferAmount > balance) {
      alert("잔액이 부족합니다.");
      return;
    }
    
    alert(`${selectedCategory} 통장으로 ${transferAmount.toLocaleString()}원 이체가 완료되었습니다.`);
    setAmount("");
    setSelectedCategory("");
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40 transition-opacity" onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 max-w-screen-sm mx-auto bg-background rounded-t-[32px] z-50 p-6 pb-24 animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground">내 통장으로 이체</h2>
          <button onClick={onClose} className="p-2 -mr-2 text-muted-foreground hover:bg-secondary rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">보낼 금액</label>
            <div className="relative">
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="얼마나 보낼까요?" 
                className="w-full bg-secondary border-none rounded-2xl px-4 py-4 text-lg font-bold text-foreground focus:ring-2 focus:ring-primary outline-none"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">원</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2 text-right">출금 가능 금액: {balance.toLocaleString()}원</p>
          </div>

          <div>
            <label className="text-sm font-medium text-muted-foreground mb-3 block">어디로 보낼까요?</label>
            <div className="grid grid-cols-2 gap-3">
              {budgets.map((b) => (
                <button
                  key={b.name}
                  onClick={() => setSelectedCategory(b.name)}
                  className={`py-3 px-4 rounded-xl border font-semibold transition-colors text-sm ${
                    selectedCategory === b.name 
                      ? 'bg-primary/10 border-primary text-primary' 
                      : 'bg-card border-border text-foreground hover:bg-secondary'
                  }`}
                >
                  {b.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8">
          <BottomCTA onClick={handleTransfer}>
            이체하기
          </BottomCTA>
        </div>
      </div>
    </>
  );
}
