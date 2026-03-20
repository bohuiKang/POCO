import PinPad from "@/components/poco/auth/PinPad";

interface LoginStepProps {
  onComplete: () => void;
}

export default function LoginStep({ onComplete }: LoginStepProps) {
  return (
    <div className="flex-1 flex flex-col h-full bg-background -mx-6">
      <div className="px-6 pt-10 text-center">
        <h1 className="text-xl font-bold text-foreground mb-2">간편 비밀번호 입력</h1>
        <p className="text-muted-foreground text-sm mb-6">등록하신 PIN 번호 6자리를 입력해주세요.</p>
      </div>
      
      <PinPad onComplete={onComplete} mode="verify" />
    </div>
  );
}
