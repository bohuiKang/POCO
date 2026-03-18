import { useState } from "react";

interface PinPadProps {
  onComplete: (pin: string) => void;
  title?: string;
  description?: string;
}

export default function PinPad({ 
  onComplete, 
  title = "간편 인증 등록", 
  description = "비밀번호 6자리를 입력해주세요" 
}: PinPadProps) {
  const [pin, setPin] = useState("");

  const handleKeyPress = (num: string) => {
    if (pin.length < 6) {
      const newPin = pin + num;
      setPin(newPin);
      if (newPin.length === 6) {
        // 부모에게 최종 PIN 전달
        setTimeout(() => onComplete(newPin), 300);
      }
    }
  };

  const handleDelete = () => setPin((prev) => prev.slice(0, -1));

  return (
    <div className="flex-1 flex flex-col items-center justify-between pt-10 h-full">
      <div className="w-full flex flex-col items-center">
        <h1 className="text-xl font-bold text-foreground mb-2">{title}</h1>
        <p className="text-muted-foreground mb-12">{description}</p>
        <div className="flex gap-3 mb-12">
          {Array.from({ length: 6 }).map((_, i) => (
            <div 
              key={i} 
              className={`w-4 h-4 rounded-full transition-colors ${i < pin.length ? 'bg-primary' : 'bg-secondary'}`} 
            />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 w-full mt-auto pb-4">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((key, i) => (
          <button
            key={i}
            disabled={!key} // 빈 칸 비활성화
            onClick={() => {
              if (key === 'del') handleDelete();
              else if (key) handleKeyPress(key);
            }}
            className={`h-16 rounded-2xl text-2xl font-medium flex items-center justify-center ${
              key ? 'active:bg-secondary/80 hover:bg-secondary/50 transition-colors' : ''
            }`}
          >
            {key === 'del' ? '지움' : key}
          </button>
        ))}
      </div>
    </div>
  );
}
