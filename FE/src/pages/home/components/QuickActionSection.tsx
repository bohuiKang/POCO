import { Bell, CreditCard } from "lucide-react";

export default function QuickActionSection() {
  return (
    <div className="flex gap-4 mt-auto shrink-0 pt-4 pb-2">
      <button 
        onClick={() => alert("예산 알림 기능은 2차 개발 예정입니다.")}
        className="card-vitality flex-1 p-5 text-center flex flex-col items-center gap-2 shadow-sm hover:shadow-md transition-shadow"
      >
        <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center text-secondary-foreground mb-1">
          <Bell className="w-5 h-5 text-muted-foreground" />
        </div>
        <p className="text-sm text-foreground font-medium">예산 알림</p>
      </button>
      <button 
        onClick={() => alert("카드 추천 기능은 준비 중입니다.")}
        className="card-vitality flex-1 p-5 text-center flex flex-col items-center gap-2 shadow-sm hover:shadow-md transition-shadow"
      >
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-1">
          <CreditCard className="w-5 h-5 opacity-80 text-primary" />
        </div>
        <p className="text-sm text-foreground font-medium">카드 추천</p>
      </button>
    </div>
  );
}
