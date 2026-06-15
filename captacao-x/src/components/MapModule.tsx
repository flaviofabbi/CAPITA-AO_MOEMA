import { Fragment, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import { PontoCaptacao, Plantao, STATUS_LABELS } from '../types';

// Corrige o caminho dos ícones padrão do Leaflet (necessário com bundlers)
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface MapModuleProps {
  pontos: PontoCaptacao[];
  plantao: Plantao | null;
}

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 1) {
      map.fitBounds(points, { padding: [40, 40] });
    } else if (points.length === 1) {
      map.setView(points[0], 13);
    }
  }, [JSON.stringify(points)]);
  return null;
}

export default function MapModule({ pontos, plantao }: MapModuleProps) {
  if (!plantao) {
    return (
      <div>
        <h2 className="text-2xl font-display font-semibold text-slate-100 mb-1">Mapa de Pontos</h2>
        <p className="text-slate-500 text-sm mt-4">
          Configure a localização do plantão na aba “Plantão” para visualizar o mapa e calcular
          as distâncias.
        </p>
      </div>
    );
  }

  const pontosComCoord = pontos.filter((p) => p.lat != null && p.lng != null);
  const points: [number, number][] = [
    [plantao.lat, plantao.lng],
    ...pontosComCoord.map((p) => [p.lat, p.lng] as [number, number]),
  ];

  return (
    <div>
      <h2 className="text-2xl font-display font-semibold text-slate-100 mb-1">Mapa de Pontos</h2>
      <p className="text-slate-500 text-sm mb-4">
        Plantão base: <span className="text-accent">{plantao.nome}</span> — as linhas pontilhadas
        mostram a distância em linha reta até cada ponto.
      </p>
      <div className="rounded-xl overflow-hidden border border-white/5" style={{ height: '65vh' }}>
        <MapContainer
          center={[plantao.lat, plantao.lng]}
          zoom={12}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          />
          <FitBounds points={points} />

          {/* Halo do plantão */}
          <CircleMarker
            center={[plantao.lat, plantao.lng]}
            radius={14}
            pathOptions={{ color: '#C9A24B', fillColor: '#C9A24B', fillOpacity: 0.15, weight: 1 }}
          />
          <Marker position={[plantao.lat, plantao.lng]}>
            <Popup>
              <strong>{plantao.nome}</strong> (Plantão)
              <br />
              {plantao.endereco}
            </Popup>
          </Marker>

          {pontosComCoord.map((p) => (
            <Fragment key={p.id}>
              <Marker position={[p.lat, p.lng]}>
                <Popup>
                  <strong>{p.nome}</strong>
                  <br />
                  {p.endereco}
                  <br />
                  Status: {STATUS_LABELS[p.status]}
                  <br />
                  {p.distanciaPlantaoKm != null && (
                    <>Distância do plantão: {p.distanciaPlantaoKm.toFixed(1)} km</>
                  )}
                </Popup>
              </Marker>
              <Polyline
                positions={[
                  [plantao.lat, plantao.lng],
                  [p.lat, p.lng],
                ]}
                pathOptions={{ color: '#C9A24B', weight: 1.5, opacity: 0.45, dashArray: '4 6' }}
              />
            </Fragment>
          ))}
        </MapContainer>
      </div>

      {pontosComCoord.length === 0 && (
        <p className="text-slate-500 text-sm mt-4">
          Nenhum ponto com localização cadastrada ainda. Adicione pontos em “Novo Ponto”.
        </p>
      )}
    </div>
  );
}
