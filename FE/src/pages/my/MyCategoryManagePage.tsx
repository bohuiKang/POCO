import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Pencil, Check } from "lucide-react";
import { useAccountStore } from "@/store/useAccountStore";
import { Input } from "@/components/ui/input";

export default function MyCategoryManagePage() {
  const navigate = useNavigate();
  const { budgets, updateBudgets, fetchBudgets } = useAccountStore();
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editName, setEditName] = useState("");

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const handleEditStart = (index: number, currentName: string) => {
    setEditingIndex(index);
    setEditName(currentName);
  };

  const handleEditSave = (index: number) => {
    if (!editName.trim()) {
      alert("카테고리 이름을 입력해주세요.");
      return;
    }

    const updated = [...budgets];
    updated[index] = { ...updated[index], name: editName.trim() };
    
    updateBudgets(updated);
    setEditingIndex(null);
  };

  return (
    <div className="flex flex-col h-full bg-background pb-4">
      <div className="flex items-center gap-2 p-4 mb-2 shrink-0">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-foreground hover:bg-secondary rounded-full transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold text-foreground">카테고리 관리</h1>
      </div>

      <div className="px-6 flex-1 overflow-y-auto">
        <p className="text-sm text-muted-foreground mb-6">
          자주 쓰는 소비 카테고리 이름을 수정할 수 있어요.<br />
          추가/삭제 기능은 준비 중입니다.
        </p>

        <div className="space-y-3">
          {budgets.map((category, index) => {
            const isEditing = editingIndex === index;

            return (
              <div 
                key={index} 
                className="flex items-center justify-between p-4 bg-card rounded-xl border border-border shadow-sm"
              >
                <div className="flex items-center gap-3 w-full">
                  <div className={`w-3 h-3 rounded-full ${category.color} shrink-0`} />
                  
                  {isEditing ? (
                    <div className="flex-1 flex items-center gap-2">
                      <Input
                        autoFocus
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="h-9 px-2 text-sm font-semibold rounded-md border-primary/50 focus-visible:ring-1 focus-visible:ring-primary"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleEditSave(index);
                          if (e.key === "Escape") setEditingIndex(null);
                        }}
                      />
                      <button 
                        onClick={() => handleEditSave(index)}
                        className="p-1.5 shrink-0 bg-primary/10 text-primary rounded-md"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex-1 flex justify-between items-center group">
                      <span className="font-semibold text-foreground">{category.name}</span>
                      <button 
                        onClick={() => handleEditStart(index, category.name)}
                        className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-md"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
