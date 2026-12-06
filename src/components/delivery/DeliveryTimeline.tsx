import { getStatusConfig, type DeliveryEvent } from '../../types/delivery';

interface DeliveryTimelineProps {
  events: DeliveryEvent[];
}

export function DeliveryTimeline({ events }: DeliveryTimelineProps) {
  if (events.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-5 text-center text-sm text-slate-500">
        Nenhuma atualização registrada ainda. Assim que o entregador escanear o QR Code, os eventos aparecerão aqui.
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-sky-700">
        Histórico da entrega
      </h2>

      <ol className="space-y-4 border-l-2 border-slate-200 ml-2 pl-4">
        {events.map((event) => {
          const config = getStatusConfig(event.status);
          const formattedDate = new Date(event.created_at).toLocaleString('pt-BR', {
            dateStyle: 'short',
            timeStyle: 'short',
          });

          return (
            <li key={event.id} className="relative space-y-2">
              <span
                className="w-3 h-3 rounded-full bg-sky-700 absolute -left-[23px] top-1.5 ring-4 ring-white"
                aria-hidden="true"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                    config?.badgeClass ?? 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {config?.emoji} {config?.label ?? event.status}
                </span>
                <span className="text-xs text-slate-500">{formattedDate}</span>
              </div>

              {event.observation && (
                <p className="text-sm text-slate-700 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
                  {event.observation}
                </p>
              )}

              {event.photo_url && (
                <a
                  href={event.photo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <img
                    src={event.photo_url}
                    alt="Foto do comprovante de entrega"
                    className="w-full max-h-64 object-cover rounded-xl border border-slate-200"
                  />
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
