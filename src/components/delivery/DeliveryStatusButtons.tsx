import {
  DELIVERY_STATUS_OPTIONS,
  type DeliveryStatus,
} from '../../types/delivery';

interface DeliveryStatusButtonsProps {
  selectedStatus: DeliveryStatus | null;
  onSelect: (status: DeliveryStatus) => void;
  disabled?: boolean;
}

export function DeliveryStatusButtons({
  selectedStatus,
  onSelect,
  disabled = false,
}: DeliveryStatusButtonsProps) {
  return (
    <div className="space-y-2.5">
      <p className="text-sm font-semibold text-slate-800">
        Selecione o status da entrega:
      </p>
      <div className="flex flex-col gap-2.5">
        {DELIVERY_STATUS_OPTIONS.map((option) => {
          const isSelected = selectedStatus === option.value;
          return (
            <button
              key={option.value}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(option.value)}
              className={`w-full px-4 py-3.5 rounded-xl border font-semibold text-left flex items-center gap-3 transition cursor-pointer disabled:opacity-60 ${
                isSelected
                  ? `${option.buttonClass} ring-2 ring-offset-2 ring-slate-400`
                  : `${option.buttonClass} opacity-90`
              }`}
            >
              <span className="text-xl leading-none" aria-hidden="true">
                {option.emoji}
              </span>
              <span className="flex-1 text-sm sm:text-base">{option.label}</span>
              {isSelected && <span className="text-xs uppercase">Selecionado</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
