export interface QuickReplyItem<T extends string> {
  value: T;
  label: string;
  description?: string;
  emoji?: string;
}

interface QuickReplyButtonsProps<T extends string> {
  items: readonly QuickReplyItem<T>[];
  selectedValue?: T | null;
  onSelect: (value: T) => void;
  columns?: 1 | 2;
}

export function QuickReplyButtons<T extends string>({
  items,
  selectedValue,
  onSelect,
  columns = 1,
}: QuickReplyButtonsProps<T>) {
  const gridClass =
    columns === 2 ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5' : 'flex flex-col gap-2.5';

  return (
    <div className={gridClass}>
      {items.map((item) => {
        const isSelected = selectedValue === item.value;
        return (
          <button
            key={item.value}
            type="button"
            onClick={() => onSelect(item.value)}
            className={`text-left px-4 py-3 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${
              isSelected
                ? 'border-sky-700 bg-sky-50 text-sky-900 shadow-sm'
                : 'border-slate-200 bg-white hover:border-sky-400 hover:bg-slate-50 text-slate-800'
            }`}
          >
            {item.emoji && (
              <span className="text-xl leading-none mt-0.5" aria-hidden="true">
                {item.emoji}
              </span>
            )}
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm sm:text-base">{item.label}</div>
              {item.description && (
                <div className="text-xs text-slate-500 mt-0.5">{item.description}</div>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
