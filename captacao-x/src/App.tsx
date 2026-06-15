import { useState, useEffect } from 'react';
import {
  collection,
  onSnapshot,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { PontoCaptacao, Plantao } from './types';
import { haversineDistance } from './utils/distance';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import PontoForm, { PontoFormData } from './components/PontoForm';
import PontosList from './components/PontosList';
import MapModule from './components/MapModule';
import ReportsModule from './components/ReportsModule';
import ConfigModule from './components/ConfigModule';

export type Tab = 'dashboard' | 'novo' | 'pontos' | 'mapa' | 'relatorios' | 'config';

export default function App() {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [pontos, setPontos] = useState<PontoCaptacao[]>([]);
  const [plantao, setPlantao] = useState<Plantao | null>(null);
  const [editingPonto, setEditingPonto] = useState<PontoCaptacao | null>(null);
  const [loading, setLoading] = useState(true);

  // Escuta os pontos de captação em tempo real
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'pontos'),
      (snap) => {
        const lista = snap.docs.map((d) => ({ id: d.id, ...d.data() } as PontoCaptacao));
        lista.sort((a, b) => b.createdAt - a.createdAt);
        setPontos(lista);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsub;
  }, []);

  // Escuta a configuração do plantão em tempo real
  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'config', 'plantao'), (snap) => {
      if (snap.exists()) setPlantao(snap.data() as Plantao);
    });
    return unsub;
  }, []);

  const calcularDistancia = (lat: number, lng: number) => {
    if (!plantao) return undefined;
    return haversineDistance(plantao.lat, plantao.lng, lat, lng);
  };

  const handleSavePonto = async (data: PontoFormData, id?: string) => {
    const distanciaPlantaoKm = calcularDistancia(data.lat, data.lng);

    if (id) {
      await updateDoc(doc(db, 'pontos', id), {
        ...data,
        distanciaPlantaoKm,
      });
    } else {
      await addDoc(collection(db, 'pontos'), {
        ...data,
        distanciaPlantaoKm,
        createdAt: Date.now(),
      });
    }

    setEditingPonto(null);
    setTab('pontos');
  };

  const handleDeletePonto = async (id: string) => {
    await deleteDoc(doc(db, 'pontos', id));
  };

  const handleSavePlantao = async (novoPlantao: Plantao) => {
    await setDoc(doc(db, 'config', 'plantao'), novoPlantao);

    // Recalcula a distância de todos os pontos já cadastrados
    await Promise.all(
      pontos.map((p) => {
        const distanciaPlantaoKm = haversineDistance(novoPlantao.lat, novoPlantao.lng, p.lat, p.lng);
        return updateDoc(doc(db, 'pontos', p.id), { distanciaPlantaoKm });
      })
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <p className="text-slate-500 text-sm">Carregando…</p>
      </div>
    );
  }

  return (
    <Layout tab={tab} setTab={setTab}>
      {tab === 'dashboard' && <Dashboard pontos={pontos} plantao={plantao} />}

      {tab === 'novo' && (
        <PontoForm
          onSave={handleSavePonto}
          plantao={plantao}
          initial={editingPonto}
          onCancel={() => {
            setEditingPonto(null);
            setTab('pontos');
          }}
        />
      )}

      {tab === 'pontos' && (
        <PontosList
          pontos={pontos}
          onEdit={(p) => {
            setEditingPonto(p);
            setTab('novo');
          }}
          onDelete={handleDeletePonto}
        />
      )}

      {tab === 'mapa' && <MapModule pontos={pontos} plantao={plantao} />}

      {tab === 'relatorios' && <ReportsModule pontos={pontos} plantao={plantao} />}

      {tab === 'config' && <ConfigModule plantao={plantao} onSave={handleSavePlantao} />}
    </Layout>
  );
}
