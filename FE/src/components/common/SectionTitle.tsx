import type { ReactNode } from "react";

interface SectionTitleProps {
  title: ReactNode;
  subtitle?: ReactNode;
  className?: string;
  subtitleClassName?: string;
}

export default function SectionTitle({
  title,
  subtitle,
  className = "",
  subtitleClassName = "text-muted-foreground mb-8",
}: SectionTitleProps) {
  return (
    <div className={className}>
      <h1 className="text-xl font-bold text-foreground mb-2 whitespace-pre-line leading-tight">
        {title}
      </h1>
      {subtitle && (
        <p className={subtitleClassName}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
