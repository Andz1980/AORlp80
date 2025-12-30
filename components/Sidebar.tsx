import React from 'react';
import { LayoutDashboard, FlaskConical, Settings, FileText, History, Box, Database } from 'lucide-react';
import { AppView } from '../types';

interface Props {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

export const Sidebar: React.FC<Props> = ({ currentView, onNavigate }) => {
  return (
    <div className="h-screen w-64 bg-slate-900 text-slate-300 fixed left-0 top-0 flex flex-col shadow-2xl z-50 no-print">
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <Box className="text-emerald-500" />
          PelletPro
        </h1>
        <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider">Evaluation System</p>
      </div>

      <nav className="flex-1 py-6 space-y-1">
        <NavItem 
          icon={<LayoutDashboard size={20} />} 
          label="Mischung" 
          active={currentView === 'dashboard'} 
          onClick={() => onNavigate('dashboard')}
        />
        <NavItem 
          icon={<FlaskConical size={20} />} 
          label="Rohstoffe" 
          active={currentView === 'ingredients'} 
          onClick={() => onNavigate('ingredients')}
        />
        <NavItem 
          icon={<Settings size={20} />} 
          label="Matrizen" 
          active={currentView === 'matrices'} 
          onClick={() => onNavigate('matrices')}
        />
        <NavItem 
          icon={<History size={20} />} 
          label="Historie" 
          active={currentView === 'history'} 
          onClick={() => onNavigate('history')}
        />
      </nav>

      <div className="p-6 border-t border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-900/50 flex items-center justify-center text-emerald-400 font-bold border border-emerald-800">
            AK
          </div>
          <div>
            <p className="text-sm font-medium text-white">Andreas Kitzel</p>
            <p className="text-xs text-slate-500">Produktion</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode; label: string; active?: boolean; onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-6 py-3 transition-colors ${
      active
        ? 'bg-emerald-500/10 text-emerald-400 border-r-2 border-emerald-500'
        : 'hover:bg-slate-800 hover:text-white'
    }`}
  >
    {icon}
    <span className="font-medium">{label}</span>
  </button>
);