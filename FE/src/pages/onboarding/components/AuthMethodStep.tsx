import { ChevronRight } from "lucide-react";

interface AuthMethodStepProps {
  onNext: (methodId: string) => void;
}

export default function AuthMethodStep({ onNext }: AuthMethodStepProps) {
  const authMethods = [
    { id: 'kakao', name: '카카오 인증서', icon: '🟡' },
    { id: 'naver', name: '네이버 인증서', icon: '🟢' },
    { id: 'pass', name: 'PASS 인증', icon: '🔵' },
  ];

  return (
    <div className="flex-1 flex flex-col pt-10">
      <h1 className="text-xl font-bold text-foreground mb-2">본인인증 방식을<br />선택해주세요</h1>
      <p className="text-muted-foreground mb-8">금융정보 연동을 위해 필요해요</p>
      
      <div className="space-y-3 mb-auto">
        {authMethods.map(method => (
          <button 
            key={method.id} 
            onClick={() => onNext(method.id)} 
            className="w-full flex items-center gap-4 p-5 bg-card border border-border rounded-2xl hover:border-primary transition-colors active:scale-[0.99]"
          >
            <span className="text-2xl">{method.icon}</span>
            <span className="font-medium text-foreground">{method.name}</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground ml-auto" />
          </button>
        ))}
      </div>
    </div>
  );
}
