export interface GeocodeResult {
  lat: number;
  lng: number;
  displayName: string;
}

/**
 * Converte um endereço em coordenadas (latitude/longitude) usando o
 * serviço gratuito Nominatim (OpenStreetMap). Não requer chave de API.
 *
 * Observação: o Nominatim pede para não fazer muitas requisições em
 * sequência muito rápida (uso justo). Para este app (uso manual,
 * clique no botão "Localizar"), está dentro do uso permitido.
 */
export async function geocodeAddress(address: string): Promise<GeocodeResult | null> {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=0&q=${encodeURIComponent(
    address
  )}`;

  const res = await fetch(url, {
    headers: {
      'Accept-Language': 'pt-BR',
    },
  });

  if (!res.ok) return null;

  const data = await res.json();
  if (!Array.isArray(data) || data.length === 0) return null;

  const first = data[0];
  return {
    lat: parseFloat(first.lat),
    lng: parseFloat(first.lon),
    displayName: first.display_name as string,
  };
}
