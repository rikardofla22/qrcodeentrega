interface QuestionBubbleProps {
  message: string;
  stepNumber?: number;
  totalSteps?: number;
}

export function QuestionBubble({
  message,
  stepNumber,
  totalSteps,
}: QuestionBubbleProps) {
  return (
    <div className="flex items-start gap-3">
      <div
        className="w-9 h-9 rounded-full bg-sky-700 text-white flex items-center justify-center text-sm font-bold shrink-0 shadow-sm"
        aria-hidden="true"
      >
        QR
      </div>
      <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm max-w-xl">
        {stepNumber !== undefined && totalSteps !== undefined && (
          <p className="text-xs font-medium text-sky-700 mb-1">
            Passo {stepNumber} de {totalSteps}
          </p>
        )}
        <p className="text-slate-800 text-sm sm:text-base leading-relaxed">
          {message}
        </p>
      </div>
    </div>
  );
}
