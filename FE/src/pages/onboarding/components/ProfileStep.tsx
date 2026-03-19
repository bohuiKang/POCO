import { useState } from "react";
import { User } from "lucide-react";
import { Input } from "@/components/ui/input";
import BottomCTA from "@/components/common/BottomCTA";

interface ProfileStepProps {
  initialProfile?: { name: string; birthDate: string; phone: string };
  onNext: (profile: { name: string; birthDate: string; phone: string }) => void;
}

export default function ProfileStep({ initialProfile, onNext }: ProfileStepProps) {
  // Store에서 주입받은 초기값을 활용하여 스텝 이동 시에도 상태 유지
  const [profile, setProfile] = useState(initialProfile || { name: "", birthDate: "", phone: "" });

  const isFormValid = profile.name.trim() !== "" && profile.birthDate.trim() !== "" && profile.phone.trim() !== "";

  return (
    <div className="flex-1 flex flex-col pt-10">
      <div className="flex justify-center mb-8">
        <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center">
          <User className="w-10 h-10 text-muted-foreground" />
        </div>
      </div>
      <h1 className="text-xl font-bold text-foreground mb-8 text-center">
        기본 정보를 입력해주세요
      </h1>
      <div className="space-y-4 mb-auto">
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">이름</label>
          <Input
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            placeholder="이름을 입력해주세요"
            className="h-14 rounded-xl bg-secondary border-0 text-base"
          />
        </div>
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">생년월일</label>
          <Input
            value={profile.birthDate}
            onChange={(e) => setProfile({ ...profile, birthDate: e.target.value })}
            placeholder="YYYY.MM.DD"
            className="h-14 rounded-xl bg-secondary border-0 text-base"
          />
        </div>
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">휴대폰 번호</label>
          <Input
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            placeholder="010-0000-0000"
            className="h-14 rounded-xl bg-secondary border-0 text-base"
          />
        </div>
      </div>
      <BottomCTA onClick={() => onNext(profile)} disabled={!isFormValid}>
        다음
      </BottomCTA>
    </div>
  );
}
