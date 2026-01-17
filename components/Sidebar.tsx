
import React, { useState } from 'react';
import { LayoutDashboard, FlaskConical, Settings, FileText, History, Box, Database, Sparkles, ShieldCheck, X, Server, Smartphone, Lock, Trash2, AlertTriangle, Check, HardDrive, BookOpen } from 'lucide-react';
import { AppView } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<Props> = ({ currentView, onNavigate, isOpen = false, onClose }) => {
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const handleFactoryReset = () => {
    localStorage.removeItem('pp_ingredients');
    localStorage.removeItem('pp_matrices');
    window.location.reload();
  };

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
           <motion.div 
             {...{
                 initial: { opacity: 0 },
                 animate: { opacity: 1 },
                 exit: { opacity: 0 }
             } as any}
             onClick={onClose}
             className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
           />
        )}
      </AnimatePresence>

      {/* Sidebar Container */}
      <div className={`
        fixed inset-y-0 left-0 w-64 bg-slate-900 text-slate-300 shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-in-out no-print
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 border-b border-slate-800 flex justify-between items-start">
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight flex items-start gap-2 leading-tight">
                <Box className="text-emerald-500 mt-1 flex-shrink-0" />
                Pressfähigkeits-<br/>analyse
            </h1>
            <div className="mt-3 space-y-0.5">
                <p className="text-xs text-emerald-400 font-medium uppercase tracking-wider flex items-center gap-1">
                    <Sparkles size={10} className="text-emerald-500 animate-pulse" />
                    KI Gestützt
                </p>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest leading-relaxed">
                    Erstellt von<br/>Andreas Kitzel
                </p>
            </div>
          </div>
          {/* Mobile Close Button */}
          <button onClick={onClose} className="lg:hidden text-slate-500 hover:text-white">
              <X size={24} />
          </button>
        </div>

        <nav className="flex-1 py-6 space-y-1 overflow-y-auto">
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
           <div className="pt-4 mt-4 border-t border-slate-800">
             <NavItem 
                icon={<BookOpen size={20} />} 
                label="Anleitung" 
                active={currentView === 'guide'} 
                onClick={() => onNavigate('guide')}
            />
           </div>
        </nav>

        <div className="p-6 border-t border-slate-800 space-y-6">
          <button 
            onClick={() => { setShowPrivacy(true); setDeleteConfirm(false); if(onClose) onClose(); }}
            className="w-full flex items-center gap-2 text-xs text-slate-500 hover:text-emerald-400 transition-colors group"
          >
            <ShieldCheck size={14} className="group-hover:text-emerald-500" />
            Datenschutz & Daten
          </button>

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

      {/* Privacy Modal */}
      <AnimatePresence>
        {showPrivacy && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 no-print">
             {/* ... Privacy Modal Content (Same as before) ... */}
            <motion.div 
              {...{
                  initial: { opacity: 0 },
                  animate: { opacity: 1 },
                  exit: { opacity: 0 }
              } as any}
              onClick={() => setShowPrivacy(false)}
              className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" 
            />
            <motion.div 
              {...{
                  initial: { opacity: 0, scale: 0.95, y: 20 },
                  animate: { opacity: 1, scale: 1, y: 0 },
                  exit: { opacity: 0, scale: 0.95, y: 20 }
              } as any}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden relative z-10 max-h-[90vh] overflow-y-auto"
            >
              <div className="bg-slate-50 border-b border-slate-100 p-6 flex justify-between items-center sticky top-0 z-10">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="text-emerald-600" />
                  Datenschutz & Kontrolle
                </h2>
                <button 
                  onClick={() => setShowPrivacy(false)}
                  className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
              
              <div className="p-6 space-y-8">
                {/* Section 1: Local Data */}
                <div className="flex gap-4">
                   <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                      <HardDrive size={20} />
                   </div>
                   <div>
                      <h3 className="font-bold text-slate-900 text-sm mb-1">Volle Datenhoheit (Local Storage)</h3>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Ihre angelegten Rohstoffe, Matrizen und Einstellungen werden <strong>ausschließlich lokal</strong> im Speicher Ihres Endgerätes abgelegt. Es erfolgt keine Synchronisation mit einer Datenbank. Sie haben jederzeit die volle Kontrolle.
                      </p>
                   </div>
                </div>

                {/* Section 2: AI Processing */}
                <div className="flex gap-4">
                   <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                      <Server size={20} />
                   </div>
                   <div>
                      <h3 className="font-bold text-slate-900 text-sm mb-1">Datensparsamkeit bei KI-Analyse</h3>
                      <p className="text-xs text-slate-500 leading-relaxed mb-2">
                        Wir senden nur die absolut notwendigen <strong>technischen Parameter</strong> an Google Gemini, um die Berechnung durchzuführen:
                      </p>
                      <ul className="text-[10px] text-slate-600 list-disc list-inside bg-slate-50 p-2 rounded border border-slate-100 font-mono">
                        <li>Anonymisierte Rohstoffwerte (Protein, Fett, etc.)</li>
                        <li>Rezepturanteile (Prozentwerte)</li>
                        <li>Geometriedaten der Matrize (Ø, Länge)</li>
                      </ul>
                      <p className="text-xs text-slate-500 leading-relaxed mt-2">
                        Es werden <strong>keine Personenbezogenen Daten</strong> oder Betriebsgeheimnisse (wie Kunden namen oder Preise) übertragen.
                      </p>
                   </div>
                </div>

                {/* Section 3: Delete Data */}
                <div className="pt-6 border-t border-slate-100">
                    <h3 className="font-bold text-slate-900 text-sm mb-4 flex items-center gap-2">
                        <Trash2 size={16} className="text-slate-400"/>
                        Datenverwaltung
                    </h3>
                    
                    {!deleteConfirm ? (
                        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 flex items-center justify-between">
                            <div>
                                <div className="text-sm font-bold text-slate-700">App-Daten zurücksetzen</div>
                                <div className="text-xs text-slate-500">Löscht alle Rohstoffe & Matrizen unwiderruflich.</div>
                            </div>
                            <button 
                                onClick={() => setDeleteConfirm(true)}
                                className="px-3 py-1.5 bg-white border border-slate-300 text-slate-600 text-xs font-bold rounded hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
                            >
                                Löschen...
                            </button>
                        </div>
                    ) : (
                        <div className="bg-red-50 rounded-lg p-4 border border-red-200 animate-in fade-in zoom-in duration-200">
                            <div className="flex items-start gap-3 mb-3">
                                <AlertTriangle className="text-red-600 flex-shrink-0" size={20} />
                                <div>
                                    <div className="text-sm font-bold text-red-700">Sind Sie sicher?</div>
                                    <div className="text-xs text-red-600 mt-1">
                                        Alle Ihre selbst angelegten Rohstoffe und Matrizen werden gelöscht. Die App wird auf den Auslieferungszustand zurückgesetzt.
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-3 justify-end">
                                <button 
                                    onClick={() => setDeleteConfirm(false)}
                                    className="px-3 py-1.5 bg-white border border-red-200 text-slate-600 text-xs font-bold rounded hover:bg-slate-50"
                                >
                                    Abbrechen
                                </button>
                                <button 
                                    onClick={handleFactoryReset}
                                    className="px-3 py-1.5 bg-red-600 text-white text-xs font-bold rounded hover:bg-red-700 shadow-sm flex items-center gap-1"
                                >
                                    <Trash2 size={12} />
                                    Alles Löschen
                                </button>
                            </div>
                        </div>
                    )}
                </div>
              </div>

              <div className="bg-slate-50 p-4 text-center border-t border-slate-100">
                <button 
                  onClick={() => setShowPrivacy(false)}
                  className="w-full px-6 py-3 bg-slate-900 text-white text-sm font-medium rounded-xl hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
                >
                  Alles klar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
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
