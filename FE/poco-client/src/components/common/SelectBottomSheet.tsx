import { useState } from "react";
import { X, Check } from "lucide-react";
import InstitutionIcon from "./InstitutionIcon";
import type { InstitutionType } from "@/lib/institutionUtils";
import { getCategoryImage } from "@/lib/categoryUtils";

interface SelectBottomSheetProps {
  title: string;
  items: string[];
  onSelect: (selected: string) => void;
  onClose: () => void;
  initialSelected?: string;
  /** 아이콘 종류 (기관 또는 카테고리) 설정 시 텍스트 옆에 아이콘 표시 */
  iconType?: InstitutionType | "category";
}

// 카테고리 이름 -> ID 매핑 (로고 표시용)
const CATEGORY_NAME_TO_ID: Record<string, number> = {
  "식비": 1,
  "생활비": 2,
  "교통": 3,
  "주거/고정비": 4,
  "의료/건강": 5,
  "쇼핑/여가": 6,
  "저축/목표": 7,
  "주거래": 8,
};

export default function SelectBottomSheet({
  title,
  items,
  onSelect,
  onClose,
  initialSelected,
  iconType,
}: SelectBottomSheetProps) {
  const [selected, setSelected] = useState(initialSelected || "");
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(onClose, 250); // wait for slide-out animation
  };

  const handleItemClick = (item: string) => {
    setSelected(item);
    // 선택된 항목에 체크 표시가 잠시 보이도록 0.4초 딜레이 후 확정 및 닫기
    setTimeout(() => {
      onSelect(item);
    }, 400);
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
        className={`relative bg-background rounded-t-3xl w-full max-w-[430px] mx-auto overflow-hidden pb-10 transition-transform duration-300 transform ${isClosing ? "translate-y-full" : "translate-y-0"}`}
      >
        <div className="px-6 py-5 flex items-center justify-between border-b border-border">
          <h2 className="text-xl text-foreground font-bold">{title}</h2>
          <button
            onClick={handleClose}
            className="p-2 -mr-2 text-muted-foreground hover:bg-secondary rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="max-h-[50vh] overflow-y-auto px-4 py-4 space-y-1">
          {items.map((item) => {
            const categoryId = CATEGORY_NAME_TO_ID[item];
            const categoryImg = iconType === "category" && categoryId ? getCategoryImage(categoryId) : null;

            return (
              <button
                key={item}
                onClick={() => handleItemClick(item)}
                className={`w-full flex items-center justify-between px-2 py-2 rounded-xl transition-all text-left ${selected === item ? "bg-primary/5" : "hover:bg-slate-50 active:scale-[0.98]"}`}
              >
                <div className="flex items-center gap-3">
                  {iconType === "category" ? (
                    <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center p-1.5 shrink-0 border border-slate-100">
                      {categoryImg ? (
                        <img src={categoryImg} alt={item} className="w-full h-full object-contain" />
                      ) : (
                        <div className="w-full h-full bg-slate-200 rounded" />
                      )}
                    </div>
                  ) : (
                    iconType && (
                      <InstitutionIcon
                        type={iconType}
                        name={item}
                        size="w-8 h-8"
                      />
                    )
                  )}
                  <span
                    className={`text-base font-semibold ${selected === item ? "text-primary font-bold" : "text-slate-600"}`}
                  >
                    {item}
                  </span>
                </div>
                {selected === item && (
                  <div className="bg-primary text-white p-0.5 rounded-full">
                    <Check className="w-3.5 h-3.5 stroke-[4]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
