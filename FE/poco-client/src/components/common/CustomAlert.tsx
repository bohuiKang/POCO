import { AlertTriangle } from 'lucide-react';
import { useAlertStore } from '@/store/useAlertStore';

export default function CustomAlert() {
  const { isOpen, message, confirm } = useAlertStore();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center px-6"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)', backdropFilter: 'blur(4px)' }}
      onClick={confirm}
    >
      <div
        className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 아이콘 영역 */}
        <div className="flex flex-col items-center pt-8 pb-4 px-6">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <AlertTriangle className="w-7 h-7 text-primary" />
          </div>

          {/* 메시지 */}
          <p className="text-sm text-center text-foreground leading-relaxed font-medium whitespace-pre-wrap">
            {message}
          </p>
        </div>

        {/* 구분선 */}
        <div className="h-px bg-border mx-0" />

        {/* 확인 버튼 */}
        <button
          onClick={confirm}
          className="w-full py-4 text-sm font-black text-primary hover:bg-primary/5 active:bg-primary/10 transition-colors duration-150"
        >
          확인
        </button>
      </div>
    </div>
  );
}
