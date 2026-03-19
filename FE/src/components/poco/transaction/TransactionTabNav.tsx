interface TransactionTabNavProps {
  activeTab: "card" | "spend";
  onTabChange: (tab: "card" | "spend") => void;
}

export default function TransactionTabNav({ activeTab, onTabChange }: TransactionTabNavProps) {
  return (
    <div className="flex bg-secondary rounded-xl p-1 mb-6">
      <button 
        onClick={() => onTabChange("card")} 
        className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors ${
          activeTab === 'card' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground/80'
        }`}
      >
        카드 거래 내역
      </button>
      <button 
        onClick={() => onTabChange("spend")} 
        className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors ${
          activeTab === 'spend' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground/80'
        }`}
      >
        소비 내역
      </button>
    </div>
  );
}
