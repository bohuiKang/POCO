import BottomCTA from "@/components/common/BottomCTA";

interface AuthConfirmStepProps {
  onNext: () => void;
}

export default function AuthConfirmStep({ onNext }: AuthConfirmStepProps) {
  return (
    <div className="flex-1 flex flex-col pt-10">
      <h1 className="text-xl font-bold text-foreground mb-2">본인 인증</h1>
      <p className="text-muted-foreground mb-8">선택하신 인증서로 본인인증을 진행합니다</p>
      
      <div className="p-6 bg-secondary rounded-2xl text-center mb-auto shadow-inner">
        <div className="text-4xl mb-4">🟡</div>
        <p className="font-semibold text-foreground">카카오 인증서</p>
        <p className="text-sm text-muted-foreground mt-2">카카오톡에서 인증을 진행해주세요</p>
      </div>
      
      <BottomCTA onClick={onNext}>
        인증하기
      </BottomCTA>
    </div>
  );
}
