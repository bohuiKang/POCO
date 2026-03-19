interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onActionClick?: () => void;
  className?: string;
}

export const EmptyState = ({ title, description, actionLabel, onActionClick, className = "" }: EmptyStateProps) => {
  return (
    <div className={`flex flex-col items-center justify-center p-8 text-center ${className}`}>
      <h3 className="text-base font-bold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-4">{description}</p>
      {actionLabel && (
        <button 
          onClick={onActionClick}
          className="px-4 py-2 bg-[var(--toss-blue)] text-white font-semibold rounded-xl text-sm"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
