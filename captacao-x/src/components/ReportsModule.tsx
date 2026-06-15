import { useState } from 'react';
import * as XLSX from 'xlsx';
import { Download } from 'lucide-react';
import { PontoCaptacao, Plantao, STATUS_LABELS, StatusPonto } from '../types';

interface ReportsModuleProps {
  pontos: PontoCaptacao[];
  plantao: Plantao | null;
}

const fmtMoeda = (n: number) =>
  n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const fmtData = (iso: string) =>
  iso ? new Date(`${iso}T00:00:00`).toLocaleDateString('pt-BR') : '—';

export default function ReportsModule({ pontos, plantao }: ReportsModuleProps) {
  const [statusFiltro, setStatusFiltro] = useState<'todos' | StatusPonto>('todos');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');

  const filtrados = pontos.filter((p) => {
    if (statusFiltro !== 'todos' && p.status !== statusFiltro) return false;
    if (dataInicio && p.dataInicioContrato < dataInicio) return false;
    if (dataFim && p.dataInicioContrato > dataFim) return false;
    return true;
  });

  const valorTotal = filtrados.reduce((s, p) => s + p.valorContrato, 0);
  const distancias = filtrados
    .map((p) => p.distanciaPlantaoKm)
    .filter((d): d is number => d != null);
  const distMedia = distancias.length
    ? distancias.reduce((a, b) => a + b, 0) / distancias.length
    : 0;

  const exportarExcel = () => {
    const linhas = filtrados.map((p) => ({
      Ponto: p.nome,
      Endereço: p.endereco,
      Status: STATUS_LABELS[p.status],
      'Valor do contrato (R$)': p.valorContrato,
      'Início do contrato': fmtData(p.dataInicioContrato),
      'Distância do plantão (km)':
        p.distanciaPlantaoKm != null ? Number(p.distanciaPlantaoKm.toFixed(2)) : '',
      Latitude: p.lat,
      Longitude: p.lng,
      Observações: p.observacoes || '',
    }));

    const wb = XLSX.utils.book_new();
    const wsPontos = XLSX.utils.json_to_sheet(linhas);
    XLSX.utils.book_append_sheet(wb, wsPontos, 'Pontos de Captação');

    const resumo = [
      { Indicador: 'Plantão base', Valor: plantao?.nome || '—' },
      { Indicador: 'Endereço do plantão', Valor: plantao?.endereco || '—' },
      { Indicador: 'Total de pontos no relatório', Valor: filtrados.length },
      { Indicador: 'Valor total dos contratos (R$)', Valor: valorTotal },
      {
        Indicador: 'Distância média até o plantão (km)',
        Valor: distancias.length ? Number(distMedia.toFixed(2)) : '—',
      },
      { Indicador: 'Filtro de status', Valor: statusFiltro === 'todos' ? 'Todos' : STATUS_LABELS[statusFiltro] },
      { Indicador: 'Período (início)', Valor: dataInicio ? fmtData(dataInicio) : 'Sem filtro' },
      { Indicador: 'Período (fim)', Valor: dataFim ? fmtData(dataFim) : 'Sem filtro' },
      { Indicador: 'Data de geração', Valor: new Date().toLocaleString('pt-BR') },
    ];
    const wsResumo = XLSX.utils.json_to_sheet(resumo);
    XLSX.utils.book_append_sheet(wb, wsResumo, 'Resumo');

    XLSX.writeFile(wb, `relatorio-captacao-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div>
      <h2 className="text-2xl font-display font-semibold text-slate-100 mb-6">
        Relatório de Captação
      </h2>

      <div className="card p-4 mb-6 flex flex-col md:flex-row gap-4 md:items-end">
        <label className="flex-1">
          <span className="text-sm text-slate-400 block mb-1">Status</span>
          <select
            value={statusFiltro}
            onChange={(e) => setStatusFiltro(e.target.value as 'todos' | StatusPonto)}
            className="input"
          >
            <option value="todos">Todos</option>
            <option value="prospeccao">Prospecção</option>
            <option value="negociacao">Em negociação</option>
            <option value="fechado">Fechado</option>
            <option value="perdido">Perdido</option>
          </select>
        </label>
        <label className="flex-1">
          <span className="text-sm text-slate-400 block mb-1">Início do contrato (de)</span>
          <input
            type="date"
            value={dataInicio}
            onChange={(e) => setDataInicio(e.target.value)}
            className="input"
          />
        </label>
        <label className="flex-1">
          <span className="text-sm text-slate-400 block mb-1">Início do contrato (até)</span>
          <input
            type="date"
            value={dataFim}
            onChange={(e) => setDataFim(e.target.value)}
            className="input"
          />
        </label>
        <button onClick={exportarExcel} className="btn-primary whitespace-nowrap">
          <Download size={16} />
          Exportar Excel
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <div className="card p-4">
          <p className="text-slate-500 text-xs mb-1">Pontos no filtro</p>
          <p className="text-xl font-display font-semibold text-slate-100">{filtrados.length}</p>
        </div>
        <div className="card p-4">
          <p className="text-slate-500 text-xs mb-1">Valor total</p>
          <p className="text-xl font-display font-semibold text-slate-100">{fmtMoeda(valorTotal)}</p>
        </div>
        <div className="card p-4 col-span-2 md:col-span-1">
          <p className="text-slate-500 text-xs mb-1">Distância média do plantão</p>
          <p className="text-xl font-display font-semibold text-slate-100">
            {distancias.length ? `${distMedia.toFixed(1)} km` : '—'}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto card">
        <table className="w-full text-sm min-w-[640px]">
          <thead>
            <tr className="text-left text-slate-500 border-b border-white/5">
              <th className="p-3">Ponto</th>
              <th className="p-3">Status</th>
              <th className="p-3">Valor</th>
              <th className="p-3">Início</th>
              <th className="p-3">Distância plantão</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((p) => (
              <tr key={p.id} className="border-b border-white/5 last:border-0">
                <td className="p-3 text-slate-200">{p.nome}</td>
                <td className="p-3 text-slate-400">{STATUS_LABELS[p.status]}</td>
                <td className="p-3 text-slate-200">{fmtMoeda(p.valorContrato)}</td>
                <td className="p-3 text-slate-400">{fmtData(p.dataInicioContrato)}</td>
                <td className="p-3 text-slate-400">
                  {p.distanciaPlantaoKm != null ? `${p.distanciaPlantaoKm.toFixed(1)} km` : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtrados.length === 0 && (
          <p className="p-4 text-slate-500 text-sm">
            Nenhum ponto encontrado para os filtros selecionados.
          </p>
        )}
      </div>
    </div>
  );
}
