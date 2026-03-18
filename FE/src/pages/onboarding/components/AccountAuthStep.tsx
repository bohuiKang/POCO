import { useState } from "react";
import { Input } from "@/components/ui/input";
import BottomCTA from "@/components/common/BottomCTA";

interface AccountAuthStepProps {
  onNext: () => void;
}

export default function AccountAuthStep({ onNext }: AccountAuthStepProps) {
  const [form, setForm] = useState({ accountNum: "", accountPw: "", secureCode: "" });

  const isValid = form.accountNum.length > 5 && form.accountPw.length === 4 && form.secureCode.length === 6;

  return (
    <div className="flex-1 flex flex-col pt-10">
      <h1 className="text-xl font-bold text-foreground mb-2">추가 정보를 입력해주세요</h1>
      <p className="text-muted-foreground mb-8">보안 검증을 위해 필요해요</p>

      <div className="space-y-4 mb-auto pt-4">
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">계좌번호</label>
          <Input 
            value={form.accountNum}
            onChange={(e) => setForm({ ...form, accountNum: e.target.value.replace(/[^0-9-]/g, "") })}
            placeholder="하이픈(-) 없이 입력해주세요" 
            className="h-14 rounded-xl bg-secondary border-0 px-4" 
          />
        </div>
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">계좌 비밀번호</label>
          <Input 
            type="password"
            value={form.accountPw}
            onChange={(e) => setForm({ ...form, accountPw: e.target.value.replace(/[^0-9]/g, "") })}
            placeholder="4자리 숫자" 
            maxLength={4} 
            className="h-14 rounded-xl bg-secondary border-0 px-4" 
          />
        </div>
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">보안 검증 코드</label>
          <Input 
            value={form.secureCode}
            onChange={(e) => setForm({ ...form, secureCode: e.target.value.replace(/[^0-9]/g, "") })}
            placeholder="6자리 숫자" 
            maxLength={6} 
            className="h-14 rounded-xl bg-secondary border-0 px-4" 
          />
        </div>
      </div>

      <BottomCTA onClick={onNext} disabled={!isValid}>
        확인
      </BottomCTA>
    </div>
  );
}
