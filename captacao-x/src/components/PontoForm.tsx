import { useState, useEffect, FormEvent } from 'react';
import { Loader2, MapPinned } from 'lucide-react';
import { PontoCaptacao, Plantao, StatusPonto } from '../types';
import { geocodeAddress } from '../utils/geocode';

export type PontoFormData = Omit<PontoCaptacao, 'id' | 'createdAt' | 'distanciaPlantaoKm'>;

interface PontoFormProps {
  onSave: (data: PontoFormData, id?: string) => void;
  onCancel: () => void;
  plantao: Plantao | null;
  initial: PontoCaptacao | null;
}

export default function PontoForm({ onSave, onCancel, plantao, initial }: PontoFormProps) {
  const [nome, setNome] = useState('');
  const [endereco, setEndereco] = useState('');
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [valorContrato, setValorContrato] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [status, setStatus] = useState<StatusPonto>('prospeccao');
  const [observacoes, setObservacoes] = useState('');
  const [geocoding, setGeocoding] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (initial) {
      setNome(initial.nome);
      setEndereco(initial.endereco);
      setLat(initial.lat);
      setLng(initial.lng);
      setValorContrato(String(initial.valorContrato).replace('.', ','));
      setDataInicio(initial.dataInicioContrato);
      setStatus(initial.status);
      setObservacoes(initial.observacoes || '');
    }
  }, [initial]);

  const handleGeocode = async () => {
    if (!endereco) return;
    setGeocoding(true);
    setErro('');
    try {
      const result = await geocodeAddress(endereco);
      if (result) {
        setLat(result.lat);
        setLng(result.lng);
      } else {
        setErro('Endereço não encontrado. Tente ajustar o texto (rua, número, cidade).');
      }
    } catch {
      setErro('Não foi possível localizar o endereço agora. Tente novamente.');
    } finally {
      setGeocoding(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (lat == null || lng == null) {
      setErro('Clique em "Localizar" para encontrar o endereço no mapa antes de salvar.');
      return;
    }
    onSave(
      {
        nome,
        endereco,
        lat,
        lng,
        valorContrato: parseFloat(valorContrato.replace(/\./g, '').replace(',', '.')) || 0,
        dataInicioContrato: dataInicio,
        status,
        observacoes,
      },
      initial?.id
    );
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-display font-semibold text-slate-100 mb-6">
        {initial ? 'Editar Ponto de Captação' : 'Novo Ponto de Captação'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4 card p-6">
        <Field label="Nome / identificação do ponto">
          <input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
            className="input"
            placeholder="Ex: Terreno Av. Brasil, 1200"
          />
        </Field>

        <Field label="Endereço">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={endereco}
              onChange={(e) => {
                setEndereco(e.target.value);
                setLat(null);
                setLng(null);
              }}
              required
              className="input flex-1"
              placeholder="Rua, número, bairro, cidade"
            />
            <button
              type="button"
              onClick={handleGeocode}
              disabled={geocoding || !endereco}
              className="btn-secondary whitespace-nowrap"
            >
              {geocoding ? <Loader2 className="animate-spin" size={16} /> : <MapPinned size={16} />}
              Localizar
            </button>
          </div>
          {lat != null && lng != null && (
            <p className="text-xs text-emerald-400 mt-1">
              ✓ Localizado: {lat.toFixed(5)}, {lng.toFixed(5)}
              {plantao && ' — a distância do plantão será calculada automaticamente.'}
            </p>
          )}
          {erro && <p className="text-xs text-red-400 mt-1">{erro}</p>}
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Valor do contrato (R$)">
            <input
              value={valorContrato}
              onChange={(e) => setValorContrato(e.target.value)}
              required
              type="text"
              inputMode="decimal"
              className="input"
              placeholder="0,00"
            />
          </Field>
          <Field label="Início do contrato">
            <input
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
              required
              type="date"
              className="input"
            />
          </Field>
        </div>

        <Field label="Status">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusPonto)}
            className="input"
          >
            <option value="prospeccao">Prospecção</option>
            <option value="negociacao">Em negociação</option>
            <option value="fechado">Fechado</option>
            <option value="perdido">Perdido</option>
          </select>
        </Field>

        <Field label="Observações (opcional)">
          <textarea
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            className="input"
            rows={3}
            placeholder="Detalhes do ponto, contato do proprietário, condições, etc."
          />
        </Field>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-primary">
            Salvar ponto
          </button>
          <button type="button" onClick={onCancel} className="btn-secondary">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm text-slate-400 mb-1 block">{label}</span>
      {children}
    </label>
  );
}
