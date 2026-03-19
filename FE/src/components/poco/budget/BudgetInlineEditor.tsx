import { useState, useEffect } from "react";
import type { BudgetCategory } from "@/services/budgetService";
import BudgetCategoryEditableRow from "./BudgetCategoryEditableRow";
import BottomCTA from "@/components/common/BottomCTA";

interface BudgetInlineEditorProps {
  initialBudgets: BudgetCategory[];
  totalAmountText?: string;
  ctaText?: string;
  onSaveAll: (finalBudgets: BudgetCategory[]) => void;
}

export default function BudgetInlineEditor({
  initialBudgets,
  totalAmountText = "총 한 달 예산",
  ctaText = "전체 저장",
  onSaveAll
}: BudgetInlineEditorProps) {
  const [localBudgets, setLocalBudgets] = useState<BudgetCategory[]>([]);
  const [currentlyEditingIndex, setCurrentlyEditingIndex] = useState<number | null>(null);

  useEffect(() => {
    if (initialBudgets.length > 0 && localBudgets.length === 0) {
      setLocalBudgets(initialBudgets.map(b => ({ ...b })));
    }
  }, [initialBudgets, localBudgets.length]);

  const totalAmount = localBudgets.reduce((sum, b) => sum + b.amount, 0);

  const handleSaveRow = (index: number, newName: string, newAmount: number) => {
    const newBudgets = [...localBudgets];
    newBudgets[index] = { ...newBudgets[index], name: newName, amount: newAmount };
    
    // Recalculate percentages
    const newTotal = newBudgets.reduce((sum, b) => sum + b.amount, 0);
    newBudgets.forEach(b => {
      b.percentage = newTotal > 0 ? Math.round((b.amount / newTotal) * 100) : 0;
    });
    
    setLocalBudgets(newBudgets);
    setCurrentlyEditingIndex(null);
  };

  const handleSaveAll = () => {
    // Determine validity? If total is 0 or negative maybe warn, but for now just save.
    onSaveAll(localBudgets);
  };

  if (initialBudgets.length === 0) {
    return <div className="flex items-center justify-center p-10 text-muted-foreground">목록을 불러오는 중...</div>;
  }

  return (
    <div className="flex flex-col h-full bg-background relative">
      <div className="flex-1 px-5 overflow-y-auto pb-24">
        <div className="bg-secondary/50 p-5 rounded-2xl mb-6 flex flex-col items-center justify-center">
          <span className="text-sm font-bold text-muted-foreground mb-1">{totalAmountText}</span>
          <span className="text-2xl font-black text-primary">{totalAmount.toLocaleString()}<span className="text-lg">원</span></span>
        </div>

        <p className="text-sm font-bold text-muted-foreground mb-4 px-1">항목을 클릭하여 예산을 수정해보세요</p>

        <div className="space-y-3">
          {localBudgets.map((category, index) => (
            <BudgetCategoryEditableRow
              key={index}
              name={category.name}
              amount={category.amount}
              totalAmount={totalAmount}
              color={category.color}
              isEditing={currentlyEditingIndex === index}
              onEditStart={() => setCurrentlyEditingIndex(index)}
              onSave={(newName, newAmount) => handleSaveRow(index, newName, newAmount)}
              onCancel={() => setCurrentlyEditingIndex(null)}
            />
          ))}
        </div>
      </div>

      <div className="mt-auto bg-background pt-4 shrink-0">
        <BottomCTA onClick={handleSaveAll} disabled={currentlyEditingIndex !== null}>
          {ctaText}
        </BottomCTA>
      </div>
    </div>
  );
}
