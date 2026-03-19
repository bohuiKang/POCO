import { useState, useEffect } from "react";
import { Check, X } from "lucide-react";

interface BudgetCategoryEditableRowProps {
  name: string;
  amount: number;
  totalAmount: number;
  color: string;
  isEditing: boolean;
  onEditStart: () => void;
  onSave: (newName: string, newAmount: number) => void;
  onCancel: () => void;
}

export default function BudgetCategoryEditableRow({
  name,
  amount,
  totalAmount,
  color,
  isEditing,
  onEditStart,
  onSave,
  onCancel
}: BudgetCategoryEditableRowProps) {
  const [editName, setEditName] = useState(name);
  const [editAmount, setEditAmount] = useState(amount.toLocaleString());

  useEffect(() => {
    setEditName(name);
    setEditAmount(amount.toLocaleString());
  }, [name, amount, isEditing]);

  const ratio = totalAmount > 0 ? Math.round((amount / totalAmount) * 100) : 0;

  const handleSave = () => {
    onSave(editName, Number(editAmount.replace(/,/g, "")));
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numericValue = e.target.value.replace(/[^0-9]/g, "");
    setEditAmount(numericValue ? Number(numericValue).toLocaleString() : "");
  };

  if (isEditing) {
    return (
      <div className="flex flex-col gap-3 p-4 bg-primary/5 rounded-2xl border-2 border-primary/40 animate-in fade-in slide-in-from-top-2">
        <div>
          <label className="text-xs font-bold text-muted-foreground ml-1 mb-1 block">카테고리명</label>
          <input 
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="bg-background px-4 py-3 rounded-xl text-sm font-bold w-full border-0 focus:ring-2 focus:ring-primary/20 outline-none"
            placeholder="카테고리명 입력"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-muted-foreground ml-1 mb-1 block">목표 예산 (원)</label>
          <div className="flex gap-2">
            <input 
              value={editAmount}
              onChange={handleAmountChange}
              className="bg-background px-4 py-3 rounded-xl text-base font-bold flex-1 border-0 focus:ring-2 focus:ring-primary/20 outline-none"
              placeholder="0"
            />
            <button 
              onClick={handleSave} 
              disabled={editName.trim() === "" || editAmount === ""}
              className="aspect-square w-12 flex items-center justify-center bg-primary text-primary-foreground rounded-xl active:scale-95 transition-transform disabled:opacity-50"
            >
              <Check className="w-5 h-5" />
            </button>
            <button 
              onClick={onCancel} 
              className="aspect-square w-12 flex items-center justify-center bg-secondary text-muted-foreground rounded-xl active:scale-95 transition-transform hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      onClick={onEditStart}
      className="flex items-center justify-between p-4 bg-secondary/80 rounded-2xl cursor-pointer active:scale-95 transition-all hover:bg-secondary border border-transparent hover:border-border/50 group"
    >
      <div className="flex items-center gap-3">
        <div className={`w-3 h-3 rounded-full ${color}`} />
        <span className="font-bold text-foreground">{name}</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="font-bold text-base">{amount.toLocaleString()}원</span>
        <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-lg w-10 text-center">{ratio}%</span>
      </div>
    </div>
  );
}
