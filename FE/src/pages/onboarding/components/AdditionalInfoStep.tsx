import { useState } from "react";
import { Input } from "@/components/ui/input";
import BottomCTA from "@/components/common/BottomCTA";

interface AdditionalInfoStepProps {
  onNext: () => void;
}

export default function AdditionalInfoStep({ onNext }: AdditionalInfoStepProps) {
  const [form, setForm] = useState({ name: "", rrnFront: "", rrnBack: "" });
  
  const isValid = form.name.trim() !== "" && form.rrnFront.length === 6 && form.rrnBack.length === 1;

  return (
    <div className="flex-1 flex flex-col pt-10">
      <h1 className="text-xl font-bold text-foreground mb-2">본인 확인을 진행해주세요</h1>
      <p className="text-muted-foreground mb-8">추가 정보가 필요해요</p>
      
      <div className="space-y-4 mb-auto pt-4">
        <Input 
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="이름을 입력해주세요" 
          className="h-14 rounded-xl bg-secondary border-0 px-4" 
        />
        <Input 
          value={form.rrnFront}
          onChange={(e) => setForm({ ...form, rrnFront: e.target.value.replace(/[^0-9]/g, '') })}
          placeholder="주민번호 앞자리 (YYMMDD)" 
          maxLength={6}
          className="h-14 rounded-xl bg-secondary border-0 px-4" 
        />
        <div className="flex items-center gap-2">
           <Input 
            value={form.rrnBack}
            onChange={(e) => setForm({ ...form, rrnBack: e.target.value.replace(/[^0-9]/g, '') })}
            placeholder="주민번호 뒷자리 첫 번째" 
            maxLength={1} 
            className="h-14 rounded-xl bg-secondary border-0 px-4" 
          />
          <span className="text-muted-foreground shrink-0 text-xl tracking-widest px-2">******</span>
        </div>
      </div>
      
      <BottomCTA onClick={onNext} disabled={!isValid}>
        다음
      </BottomCTA>
    </div>
  );
}
