import { useState } from "react";
import { Check, ChevronRight } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";

interface TermsAgreementStepProps {
  onNext: () => void;
}

export default function TermsAgreementStep({ onNext }: TermsAgreementStepProps) {
  const [termsAgreed, setTermsAgreed] = useState(false);

  return (
    <div className="flex-1 flex flex-col pt-10">
      <h1 className="text-xl font-bold text-foreground mb-2">약관에 동의해주세요</h1>
      <p className="text-muted-foreground mb-8">서비스 이용을 위해 동의가 필요해요</p>

      <div 
        onClick={() => setTermsAgreed(!termsAgreed)} 
        className="flex items-center gap-3 p-4 bg-secondary rounded-2xl mb-4 cursor-pointer hover:opacity-90 active:scale-[0.99] transition-all"
      >
        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${termsAgreed ? 'bg-primary' : 'bg-muted-foreground/30'}`}>
          {termsAgreed && <Check className="w-4 h-4 text-primary-foreground" />}
        </div>
        <span className="font-semibold text-foreground">전체 동의하기</span>
      </div>

      <div className="space-y-3 mb-auto">
        {['마이데이터 서비스 이용 동의', '오픈뱅킹 서비스 이용 동의', '개인정보 수집 및 이용 동의'].map((title, i) => (
          <div key={i} className="flex items-center justify-between p-4 bg-card border border-border rounded-2xl cursor-pointer hover:border-primary transition-colors">
            <div className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center ${termsAgreed ? 'bg-primary' : 'bg-muted-foreground/30'}`}>
                {termsAgreed && <Check className="w-4 h-4 text-primary-foreground" />}
              </div>
              <span className="text-card-foreground text-sm font-medium">{title}</span>
              <span className="text-xs text-primary bg-primary/10 px-1.5 py-0.5 rounded-md">필수</span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </div>
        ))}
      </div>
      <BottomCTA onClick={onNext} disabled={!termsAgreed}>
        동의하고 계속하기
      </BottomCTA>
    </div>
  );
}
