import PinPad from "@/components/poco/auth/PinPad";

interface AccountAuthStepProps {
  onNext: () => void;
}

export default function AccountAuthStep({ onNext }: AccountAuthStepProps) {
  return (
    <PinPad 
      title="마이데이터 & 오픈뱅킹 통합 인증" 
      description="데이터 조회 및 출금 이체 서비스 동의를 위해 비밀번호를 입력합니다."
      onComplete={onNext} 
    />
  );
}
