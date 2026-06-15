export type StatusPonto = 'prospeccao' | 'negociacao' | 'fechado' | 'perdido';

export interface Plantao {
  nome: string;
  endereco: string;
  lat: number;
  lng: number;
}

export interface PontoCaptacao {
  id: string;
  nome: string;
  endereco: string;
  lat: number;
  lng: number;
  valorContrato: number;
  dataInicioContrato: string; // formato AAAA-MM-DD
  status: StatusPonto;
  observacoes?: string;
  distanciaPlantaoKm?: number;
  createdAt: number;
}

export const STATUS_LABELS: Record<StatusPonto, string> = {
  prospeccao: 'Prospecção',
  negociacao: 'Em negociação',
  fechado: 'Fechado',
  perdido: 'Perdido',
};

export const STATUS_COLORS: Record<StatusPonto, string> = {
  prospeccao: '#8993A6',
  negociacao: '#C9A24B',
  fechado: '#34D399',
  perdido: '#F87171',
};
