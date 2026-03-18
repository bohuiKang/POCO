interface AmountTextProps {
  amount: number;
  showSign?: boolean;
}

export const AmountText = ({ amount, showSign = false }: AmountTextProps) => {
  const isPositive = amount > 0;
  const isNegative = amount < 0;
  
  const sign = showSign && isPositive ? "+" : "";
  const colorClass = showSign ? (isPositive ? "text-red-500" : isNegative ? "text-blue-500" : "text-foreground") : "text-foreground";

  return (
    <span className={colorClass}>
      {sign}{amount.toLocaleString()}원
    </span>
  );
};
