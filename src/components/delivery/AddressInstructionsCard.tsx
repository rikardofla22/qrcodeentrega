interface AddressInstructionsCardProps {
  formattedInstructions: string;
}

export function AddressInstructionsCard({
  formattedInstructions,
}: AddressInstructionsCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-2">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-sky-700">
        Instruções de entrega
      </h2>
      <pre className="whitespace-pre-wrap font-sans text-sm sm:text-base text-slate-800 bg-slate-50 border border-slate-200 rounded-xl p-3.5 leading-relaxed">
        {formattedInstructions}
      </pre>
    </div>
  );
}
