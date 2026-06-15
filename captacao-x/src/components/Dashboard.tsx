import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { PontoCaptacao, Plantao, STATUS_LABELS, STATUS_COLORS } from '../types';

interface DashboardProps {
  pontos: PontoCaptacao[];
  plantao: Plantao | null;
}

const fmtMoeda = (n: number) =>
  n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function Dashboard({ pontos, plantao }: DashboardProps) {
  const total = pontos.length;
  const valorTotal = pontos.reduce((s, p) => s + (p.valorContrato || 0), 0);
  const valorMedio = total ? valorTotal / total : 0;

  const distancias = pontos
    .map((p) => p.distanciaPlantaoKm)
    .filter((d): d is number => d != null);
  const distMedia = distancias.length
    ? distancias.reduce((a, b) => a + b, 0) / distancias.length
    : 0;
  const maisProximo = distancias.length ? Math.min(...distancias) : null;
  const maisDistante = distancias.length ? Math.max(...distancias) : null;

  const statusCount = pontos.reduce((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(statusCount).map(([status, count]) => ({
    name: STATUS_LABELS[status as keyof typeof STATUS_LABELS] || status,
    value: count,
    color: STATUS_COLORS[status as keyof typeof STATUS_COLORS] || '#8993A6',
  }));

  return (
    <div>
      <h2 className="text-2xl font-display font-semibold text-slate-100 mb-1">
        Painel Geral
      </h2>
      <p className="text-slate-500 mb-6 text-sm">
        {plantao
          ? `Plantão base: ${plantao.nome}`
          : 'Configure o plantão base na aba "Plantão" para habilitar o cálculo de distâncias.'}
      </p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card label="Total de pontos" value={total.toString()} />
        <Card label="Valor total em contratos" value={fmtMoeda(valorTotal)} />
        <Card label="Valor médio por ponto" value={fmtMoeda(valorMedio)} />
        <Card
          label="Distância média do plantão"
          value={distancias.length ? `${distMedia.toFixed(1)} km` : '—'}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-slate-200 font-medium mb-4">Status dos pontos</h3>
          {total === 0 ? (
            <p className="text-slate-500 text-sm">
              Nenhum ponto cadastrado ainda. Use “Novo Ponto” para começar.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: '#1B2230',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 8,
                    color: '#E7EAF0',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12, color: '#8993A6' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card p-6">
          <h3 className="text-slate-200 font-medium mb-4">Distâncias até o plantão</h3>
          {!plantao ? (
            <p className="text-slate-500 text-sm">
              Configure o plantão para ver as distâncias.
            </p>
          ) : distancias.length === 0 ? (
            <p className="text-slate-500 text-sm">
              Nenhum ponto com localização calculada ainda.
            </p>
          ) : (
            <div className="space-y-4">
              <Linha label="Ponto mais próximo" valor={`${maisProximo!.toFixed(1)} km`} />
              <Linha label="Ponto mais distante" valor={`${maisDistante!.toFixed(1)} km`} />
              <Linha label="Distância média" valor={`${distMedia.toFixed(1)} km`} />
              <div className="pt-2 border-t border-white/5 text-xs text-slate-500">
                Base de cálculo: {plantao.nome} — {plantao.endereco}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <p className="text-slate-500 text-xs mb-1">{label}</p>
      <p className="text-xl font-display font-semibold text-slate-100">{value}</p>
    </div>
  );
}

function Linha({ label, valor }: { label: string; valor: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-slate-400">{label}</span>
      <span className="text-sm font-medium text-accent">{valor}</span>
    </div>
  );
}
