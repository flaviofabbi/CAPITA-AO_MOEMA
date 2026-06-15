import { ReactNode } from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  MapPin,
  Map as MapIcon,
  FileBarChart,
  Settings,
  Radar,
} from 'lucide-react';
import type { Tab } from '../App';

interface NavItem {
  id: Tab;
  label: string;
  icon: typeof LayoutDashboard;
}

const items: NavItem[] = [
  { id: 'dashboard', label: 'Painel', icon: LayoutDashboard },
  { id: 'novo', label: 'Novo Ponto', icon: PlusCircle },
  { id: 'pontos', label: 'Pontos', icon: MapPin },
  { id: 'mapa', label: 'Mapa', icon: MapIcon },
  { id: 'relatorios', label: 'Relatórios', icon: FileBarChart },
  { id: 'config', label: 'Plantão', icon: Settings },
];

interface LayoutProps {
  tab: Tab;
  setTab: (tab: Tab) => void;
  children: ReactNode;
}

export default function Layout({ tab, setTab, children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-bg text-slate-200">
      {/* Sidebar - desktop */}
      <aside className="hidden md:flex md:flex-col w-64 bg-bg-surface border-r border-white/5 p-6 shrink-0">
        <div className="flex items-center gap-2 mb-1">
          <Radar className="text-accent" size={22} />
          <h1 className="text-xl font-display font-semibold text-accent">Captação X</h1>
        </div>
        <p className="text-xs text-slate-500 mb-8">Gestão de Pontos de Captação</p>
        <nav className="flex flex-col gap-1">
          {items.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors text-left ${
                tab === id
                  ? 'bg-accent/10 text-accent border border-accent/20'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>
        <div className="mt-auto pt-6 text-[11px] text-slate-600 leading-relaxed">
          Distâncias calculadas a partir do plantão configurado em
          “Plantão”.
        </div>
      </aside>

      {/* Header - mobile */}
      <header className="md:hidden flex items-center gap-2 px-4 py-4 bg-bg-surface border-b border-white/5 sticky top-0 z-40">
        <Radar className="text-accent" size={20} />
        <h1 className="text-lg font-display font-semibold text-accent">Captação X</h1>
      </header>

      <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 overflow-x-hidden max-w-6xl w-full mx-auto">
        {children}
      </main>

      {/* Bottom nav - mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-bg-surface border-t border-white/5 flex justify-around py-1.5 z-50">
        {items.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex flex-col items-center gap-0.5 px-2 py-1.5 text-[10px] rounded-lg transition-colors ${
              tab === id ? 'text-accent' : 'text-slate-500'
            }`}
          >
            <Icon size={20} />
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
