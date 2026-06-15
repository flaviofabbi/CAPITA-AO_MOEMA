import { useState, useEffect, FormEvent } from 'react';
import { Loader2, MapPinned, CheckCircle2 } from 'lucide-react';
import { Plantao } from '../types';
import { geocodeAddress } from '../utils/geocode';

interface ConfigModuleProps {
  plantao: Plantao | null;
  onSave: (plantao: Plantao) => void;
}

export default function ConfigModule({ plantao, onSave }: ConfigModuleProps) {
  const [nome, setNome] = useState('');
  const [endereco, setEndereco] = useState('');
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [geocoding, setGeocoding] = useState(false);
  const [erro, setErro] = useState('');
  const [salvo, setSalvo] = useState(false);

  useEffect(() => {
    if (plantao) {
      setNome(plantao.nome);
      setEndereco(plantao.endereco);
      setLat(plantao.lat);
      setLng(plantao.lng);
    }
  }, [plantao]);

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
    onSave({ nome, endereco, lat, lng });
    setSalvo(true);
    setTimeout(() => setSalvo(false), 3000);
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-display font-semibold text-slate-100 mb-1">
        Configuração do Plantão
      </h2>
      <p className="text-slate-500 text-sm mb-6">
        Esta é a base (onde os corretores ficam). A distância de todos os pontos de captação é
        calculada a partir daqui.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4 card p-6">
        <label className="block">
          <span className="text-sm text-slate-400 mb-1 block">Nome do plantão</span>
          <input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
            className="input"
            placeholder="Ex: Plantão Lavvi Jardim da Hípica"
          />
        </label>

        <label className="block">
          <span className="text-sm text-slate-400 mb-1 block">Endereço</span>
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
            </p>
          )}
          {erro && <p className="text-xs text-red-400 mt-1">{erro}</p>}
        </label>

        <button type="submit" className="btn-primary">
          Salvar plantão
        </button>

        {salvo && (
          <p className="text-xs text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 size={14} />
            Salvo! As distâncias de todos os pontos foram recalculadas.
          </p>
        )}
      </form>
    </div>
  );
}
