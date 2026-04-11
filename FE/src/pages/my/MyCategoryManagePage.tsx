import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ChevronLeft, 
  Pencil, 
  Check, 
  Plus, 
  Trash2, 
  X,
  LayoutGrid
} from "lucide-react";
import { useAccountStore } from "@/store/useAccountStore";

export default function MyCategoryManagePage() {
  const navigate = useNavigate();
  const { budgets, updateBudgets, fetchBudgets } = useAccountStore();
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const handleEditStart = (index: number, currentName: string) => {
    setEditingIndex(index);
    setEditName(currentName);
  };

  const handleEditSave = (index: number) => {
    if (!editName.trim()) return;
    const updated = [...budgets];
    updated[index] = { ...updated[index], name: editName.trim() };
    updateBudgets(updated);
    setEditingIndex(null);
  };

  const handleAddCategory = () => {
    if (!newName.trim()) return;
    const newCategory = {
      name: newName.trim(),
      amount: 0,
      currentBalance: 0,
      percentage: 0,
      status: 'NORMAL' as const,
      bankName: "임시",
      accountNumber: "0000-0000",
      color: "bg-slate-400"
    };
    updateBudgets([...budgets, newCategory]);
    setNewName("");
    setIsAdding(false);
  };

  const handleDeleteCategory = (index: number) => {
    if (confirm("이 카테고리를 삭제하시겠습니까?")) {
      const updated = budgets.filter((_, i) => i !== index);
      updateBudgets(updated);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 -mx-4 pb-20 animate-in fade-in slide-in-from-right-4 duration-500">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-xl px-4 py-4 flex items-center justify-between border-b border-slate-200/60">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 -ml-1 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <ChevronLeft className="w-6 h-6 text-foreground" />
          </button>
          <h1 className="text-lg font-black text-foreground tracking-tight">카테고리 관리</h1>
        </div>
      </header>

      <div className="px-6 py-8 flex-1">
        <div className="flex items-center justify-between mb-6">
          <div className="space-y-1">
            <h2 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">나의 소비 카테고리</h2>
            <p className="text-xs font-bold text-slate-400">지정된 카테고리로 예산을 분배합니다.</p>
          </div>
          <button 
            onClick={() => setIsAdding(true)}
            className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center shadow-lg shadow-slate-900/10 active:scale-95 transition-all"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* Add New Category Input */}
        {isAdding && (
          <div className="mb-4 p-5 bg-white rounded-[28px] border-2 border-primary/20 shadow-xl shadow-primary/5 animate-in zoom-in-95 duration-300">
            <div className="flex items-center gap-3">
              <input 
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="flex-1 bg-slate-50 px-4 py-3 rounded-2xl text-sm font-bold border-none focus:ring-2 focus:ring-primary/20 outline-none"
                placeholder="새 카테고리 이름"
                onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
              />
              <button 
                onClick={handleAddCategory}
                className="w-11 h-11 bg-slate-900 text-white rounded-2xl flex items-center justify-center"
              >
                <Check className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setIsAdding(false)}
                className="w-11 h-11 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {budgets.map((category, index) => {
            const isEditing = editingIndex === index;

            return (
              <div 
                key={index} 
                className="group relative flex items-center justify-between p-5 bg-white rounded-[28px] border border-slate-200/60 shadow-sm transition-all"
              >
                <div className="flex items-center gap-4 flex-1 mr-2">
                  <div className={`w-10 h-10 rounded-2xl ${category.color || 'bg-slate-200'} flex items-center justify-center shadow-sm`}>
                    <LayoutGrid className="w-5 h-5 text-white/50" />
                  </div>
                  
                  {isEditing ? (
                    <div className="flex-1 flex items-center gap-2">
                      <input
                        autoFocus
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="flex-1 bg-slate-50 px-3 py-2 rounded-xl text-sm font-bold border-none focus:ring-2 focus:ring-primary/20 outline-none"
                        onKeyDown={(e) => e.key === "Enter" && handleEditSave(index)}
                      />
                      <button 
                        onClick={() => handleEditSave(index)}
                        className="p-2 text-primary hover:bg-primary/10 rounded-xl"
                      >
                        <Check className="w-5 h-5" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-[15px] font-bold text-foreground tracking-tight">{category.name}</span>
                  )}
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => handleEditStart(index, category.name)}
                    className="p-2.5 text-slate-300 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteCategory(index)}
                    className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
