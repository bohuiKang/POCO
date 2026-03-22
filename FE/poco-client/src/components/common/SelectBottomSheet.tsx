import { useState } from "react";
import { X, Check } from "lucide-react";

interface SelectBottomSheetProps {
  title: string;
  items: string[];
  onSelect: (selected: string) => void;
  onClose: () => void;
  initialSelected?: string;
}

export default function SelectBottomSheet({
  title,
  items,
  onSelect,
  onClose,
  initialSelected,
}: SelectBottomSheetProps) {
  const [selected, setSelected] = useState(initialSelected || "");
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(onClose, 250); // wait for slide-out animation
  };

  const handleConfirm = () => {
    onSelect(selected);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 transition-opacity"
        onClick={handleClose}
      />

      {/* Sheet Content */}
      <div
        className={`relative bg-background rounded-t-3xl w-full max-w-screen-sm mx-auto shadow-2xl overflow-hidden transition-transform duration-300 transform ${isClosing ? "translate-y-full" : "translate-y-0"}`}
      >
        <div className="px-6 py-5 flex items-center justify-between border-b border-border">
          <h2 className="text-xl text-foreground">{title}</h2>
          <button
            onClick={handleClose}
            className="p-2 -mr-2 text-muted-foreground hover:bg-secondary rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="max-h-[50vh] overflow-y-auto px-4 py-2">
          {items.map((item) => (
            <button
              key={item}
              onClick={() => setSelected(item)}
              className={`w-full flex items-center justify-between px-4 py-4 rounded-xl transition-all text-left group ${selected === item ? "bg-slate-100" : "hover:bg-slate-50 active:scale-[0.98]"}`}
            >
              <span
                className={`text-base font-semibold ${selected === item ? "text-slate-900" : "text-slate-600 group-hover:text-slate-900"}`}
              >
                {item}
              </span>
              {selected === item && <Check className="w-5 h-5 text-slate-900" />}
            </button>
          ))}
        </div>

        <div className="px-6 pt-2 pb-8 border-t border-border bg-background/50 backdrop-blur-md">
          <button
            onClick={handleConfirm}
            disabled={!selected}
            className="w-full h-14 mt-4 bg-primary text-white text-lg rounded-xl opacity-100 disabled:opacity-50 transition-opacity font-semibold"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
}
