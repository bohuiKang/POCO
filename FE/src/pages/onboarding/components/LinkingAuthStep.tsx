import PinPad from "@/components/poco/auth/PinPad";

interface LinkingAuthStepProps {
  onNext: () => void;
}

export default function LinkingAuthStep({ onNext }: LinkingAuthStepProps) {
  return (
    <div className="flex-1 flex flex-col h-full bg-background -mx-6">
      <div className="px-6 pt-10">
        <h1 className="text-xl font-bold text-foreground mb-2">금융 데이터 연동 인증</h1>
        <p className="text-muted-foreground text-sm mb-6">금융기관 연동을 위해 PIN 번호를 입력해주세요.</p>
      </div>
      
      {/* PIN Pad component can handle its own internal verification or we mock success here */}
      <PinPad onComplete={onNext} mode="verify" />
    </div>
  );
}
