import { Pencil, Trash2, Inbox } from 'lucide-react';
import { PontoCaptacao, STATUS_LABELS } from '../types';

interface PontosListProps {
  pontos: PontoCaptacao[];
  onEdit: (ponto: PontoCaptacao) => void;
  onDelete: (id: string) => void;
}

const STATUS_STYLES: Record<string, string> = {
  prospeccao: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
  negociacao: 'bg-accent/10 text-accent border-accent/30',
  fechado: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  perdido: 'bg-red-500/10 text-red-400 border-red-500/30',
};

const fmtMoeda = (n: number) =>
  n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const fmtData = (iso: string) =>
  iso ? new Date(`${iso}T00:00:00`).toLocaleDateString('pt-BR') : '—';

export default function PontosList({ pontos, onEdit, onDelete }: PontosListProps) {
  return (
    <div>
      <h2 className="text-2xl font-display font-semibold text-slate-100 mb-6">
        Pontos de Captação
      </h2>

      {pontos.length === 0 ? (
        <div className="card p-10 flex flex-col items-center text-center text-slate-500">
          <Inbox size={32} className="mb-3 text-slate-600" />
          <p className="text-sm">
            Nenhum ponto cadastrado ainda. Use “Novo Ponto” no menu para adicionar o primeiro.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {pontos.map((p) => (
            <div
              key={p.id}
              className="card p-4 flex flex-col md:flex-row md:items-center gap-3 md:gap-6"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h3 className="font-medium text-slate-100 truncate">{p.nome}</h3>
                  <span className={`badge ${STATUS_STYLES[p.status]}`}>
                    {STATUS_LABELS[p.status]}
                  </span>
                </div>
                <p className="text-xs text-slate-500 truncate">{p.endereco}</p>
                {p.observacoes && (
                  <p className="text-xs text-slate-600 truncate mt-1">{p.observacoes}</p>
                )}
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <Info label="Valor" value={fmtMoeda(p.valorContrato)} />
                <Info label="Início" value={fmtData(p.dataInicioContrato)} />
                <Info
                  label="Distância plantão"
                  value={p.distanciaPlantaoKm != null ? `${p.distanciaPlantaoKm.toFixed(1)} km` : '—'}
                />
              </div>

              <div className="flex gap-2 md:flex-col md:justify-center">
                <button
                  onClick={() => onEdit(p)}
                  className="btn-secondary px-3"
                  aria-label="Editar"
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Excluir o ponto "${p.nome}"?`)) onDelete(p.id);
                  }}
                  className="btn-secondary px-3 text-red-400 hover:text-red-300"
                  aria-label="Excluir"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-slate-500 text-[11px]">{label}</p>
      <p className="text-slate-200">{value}</p>
    </div>
  );
}
