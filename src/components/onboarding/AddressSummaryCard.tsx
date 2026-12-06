interface AddressSummaryCardProps {
  formattedInstructions: string;
  isSaving: boolean;
  onConfirm: () => void;
  onBack: () => void;
}

export function AddressSummaryCard({
  formattedInstructions,
  isSaving,
  onConfirm,
  onBack,
}: AddressSummaryCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-sky-700">
          Resumo para o entregador
        </h3>
      </div>

      <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl p-3.5 leading-relaxed">
        {formattedInstructions}
      </pre>

      <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
        <button
          type="button"
          onClick={onBack}
          disabled={isSaving}
          className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
        >
          Voltar e editar
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isSaving}
          className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-60 transition cursor-pointer"
        >
          {isSaving ? 'Salvando endereço...' : 'Confirmar e salvar endereço'}
        </button>
      </div>
    </div>
  );
}
