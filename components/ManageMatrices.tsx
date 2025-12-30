import React, { useState } from 'react';
import { Matrix } from '../types';
import { Trash2, Plus, Disc, Calculator, Ruler, ArrowDownToLine, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  matrices: Matrix[];
  onAdd: (m: Matrix) => void;
  onDelete: (id: string) => void;
}

// Visual component to render the cross-section of the matrix die
const MatrixCrossSection: React.FC<{ diameter: number; length: number }> = ({ diameter, length }) => {
    // Scaling for visualization (fit within 48x48 box)
    // We exaggerate the width (diameter) slightly for visibility relative to length
    const scaleH = 1.2; // Scale height (length)
    const scaleW = 3.0; // Scale width (diameter)
    
    // Clamp values to keep SVG sane
    const h = Math.min(44, Math.max(12, length * 0.8)); 
    const w = Math.min(24, Math.max(4, diameter * 1.5)); 

    return (
        <div className="w-16 h-16 bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center relative overflow-hidden group-hover:bg-white group-hover:border-emerald-200 transition-colors">
            {/* Grid Background for technical feel */}
            <div className="absolute inset-0 opacity-10" 
                 style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '4px 4px' }}>
            </div>
            
            <svg width="48" height="48" viewBox="0 0 48 48" className="drop-shadow-sm">
                <defs>
                    <linearGradient id="steelGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#94a3b8" />
                        <stop offset="50%" stopColor="#cbd5e1" />
                        <stop offset="100%" stopColor="#94a3b8" />
                    </linearGradient>
                </defs>
                
                {/* The Steel Body (Cross Section) */}
                <path
                  d={`
                    M ${24 - w - 6} ${24 - h/2} 
                    L ${24 + w + 6} ${24 - h/2} 
                    L ${24 + w + 6} ${24 + h/2} 
                    L ${24 - w - 6} ${24 + h/2} 
                    Z
                  `}
                  fill="url(#steelGradient)"
                  stroke="#475569"
                  strokeWidth="1.5"
                />
                
                {/* The Press Channel (Hole) */}
                <rect
                    x={24 - w/2}
                    y={24 - h/2}
                    width={w}
                    height={h}
                    fill="#f1f5f9" /* Matches bg */
                    stroke="#64748b"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                />

                {/* Dimension Arrows (Schematic) */}
                {/* Length Arrow on right */}
                <line x1={24 + w + 10} y1={24 - h/2} x2={24 + w + 10} y2={24 + h/2} stroke="#64748b" strokeWidth="1" />
                <line x1={24 + w + 8} y1={24 - h/2} x2={24 + w + 12} y2={24 - h/2} stroke="#64748b" strokeWidth="1" />
                <line x1={24 + w + 8} y1={24 + h/2} x2={24 + w + 12} y2={24 + h/2} stroke="#64748b" strokeWidth="1" />
            </svg>
            
            {/* Tiny Label overlay */}
            <div className="absolute bottom-0.5 right-1 text-[8px] font-mono text-slate-400">
                1:{length/diameter < 10 ? (length/diameter).toFixed(1) : Math.round(length/diameter)}
            </div>
        </div>
    );
};

export const ManageMatrices: React.FC<Props> = ({ matrices, onAdd, onDelete }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newMat, setNewMat] = useState<Partial<Matrix>>({
    diameter: 3.0,
    channelLength: 18,
    name: '',
    description: ''
  });

  // Derived state for preview
  const compressionRatio = (newMat.diameter && newMat.channelLength) 
    ? `1:${(newMat.channelLength / newMat.diameter).toFixed(1).replace(/\.0$/, '')}` 
    : '-';

  const handleSave = () => {
    if (!newMat.name || !newMat.diameter || !newMat.channelLength) return;
    
    const id = 'm_' + Date.now();
    const cr = `1:${(newMat.channelLength / newMat.diameter).toFixed(1).replace(/\.0$/, '')}`;
    
    onAdd({
      id,
      name: newMat.name,
      diameter: Number(newMat.diameter),
      channelLength: Number(newMat.channelLength),
      compressionRatio: cr,
      description: newMat.description || ''
    });
    setNewMat({ diameter: 3.0, channelLength: 18, name: '', description: '' });
    setIsAdding(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Matrizenverwaltung</h2>
          <p className="text-slate-500">Technische Konfiguration der Presswerkzeuge (Durchmesser & Kanallänge).</p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          disabled={isAdding}
          className="bg-slate-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-slate-800 disabled:opacity-50"
        >
          <Plus size={18} /> Neue Matrize
        </button>
      </div>

      {isAdding && (
         <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-xl border border-slate-200 shadow-lg mb-6"
          >
            <h3 className="font-bold text-slate-800 mb-4">Neues Werkzeug anlegen</h3>
            <div className="flex gap-6">
                {/* Live Preview of the Icon */}
                <div className="w-32 flex flex-col items-center justify-center bg-slate-50 rounded-lg border border-slate-200 p-4">
                    <span className="text-xs font-bold text-slate-400 mb-2 uppercase">Vorschau</span>
                    <div className="scale-150">
                        <MatrixCrossSection 
                            diameter={newMat.diameter || 3} 
                            length={newMat.channelLength || 15} 
                        />
                    </div>
                    {/* CR Explanation Tooltip - Creation Mode */}
                    <div className="mt-4 relative group cursor-help">
                         <div className="text-xs font-mono text-slate-500 flex items-center gap-1 bg-slate-100 px-2 py-1 rounded">
                             CR {compressionRatio} <HelpCircle size={10} />
                         </div>
                         <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 bg-slate-800 text-white text-xs p-3 rounded shadow-xl z-50 hidden group-hover:block pointer-events-none text-center">
                             <div className="font-bold mb-1 text-emerald-400 border-b border-slate-600 pb-1">Kompressionsrate (CR)</div>
                             <p className="mb-2 font-mono text-[10px]">Formel: Länge (L) / Ø</p>
                             <p className="text-[10px] text-slate-300 leading-tight">
                                Gibt an, wie stark das Material im Presskanal verdichtet wird. Ein höheres Verhältnis bedeutet härtere Pellets, aber auch höheren Energiebedarf.
                             </p>
                             <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-800 rotate-45"></div>
                         </div>
                    </div>
                </div>

                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="col-span-2">
                        <label className="block text-xs font-medium text-slate-500 mb-1">Bezeichnung</label>
                        <input 
                            type="text" 
                            value={newMat.name || ''}
                            onChange={e => setNewMat({...newMat, name: e.target.value})}
                            className="w-full border border-slate-300 rounded p-2 focus:ring-2 focus:ring-slate-500 outline-none"
                            placeholder="z.B. Spezial 5mm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Bohrung / Durchmesser (mm)</label>
                        <input 
                            type="number" 
                            step="0.1"
                            value={newMat.diameter}
                            onChange={e => setNewMat({...newMat, diameter: parseFloat(e.target.value)})}
                            className="w-full border border-slate-300 rounded p-2 outline-none"
                        />
                    </div>
                     <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Presskanallänge (mm)</label>
                        <input 
                            type="number" 
                            step="1"
                            value={newMat.channelLength}
                            onChange={e => setNewMat({...newMat, channelLength: parseFloat(e.target.value)})}
                            className="w-full border border-slate-300 rounded p-2 outline-none"
                        />
                    </div>
                    
                    <div className="col-span-2">
                        <label className="block text-xs font-medium text-slate-500 mb-1">Beschreibung</label>
                        <input 
                            type="text" 
                            value={newMat.description || ''}
                            onChange={e => setNewMat({...newMat, description: e.target.value})}
                            className="w-full border border-slate-300 rounded p-2 outline-none"
                            placeholder="Einsatzzweck..."
                        />
                    </div>
                </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-100">
                <button onClick={() => setIsAdding(false)} className="text-slate-500 hover:bg-slate-100 px-4 py-2 rounded">Abbrechen</button>
                <button onClick={handleSave} className="bg-slate-900 text-white px-6 py-2 rounded hover:bg-slate-800 font-medium">Speichern</button>
            </div>
          </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
        {matrices.map(matrix => (
            <motion.div
                key={matrix.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white border border-slate-200 rounded-xl p-4 relative group hover:shadow-md transition-shadow hover:border-emerald-200"
            >
                <button 
                    onClick={() => onDelete(matrix.id)}
                    className="absolute top-4 right-4 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 z-10"
                >
                    <Trash2 size={18} />
                </button>

                <div className="flex gap-4 mb-3">
                    <MatrixCrossSection diameter={matrix.diameter} length={matrix.channelLength} />
                    
                    <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-slate-900 truncate pr-6">{matrix.name}</h3>
                        
                        {/* CR Tooltip in List View */}
                        <div className="text-xs font-semibold text-emerald-600 flex items-center gap-1 mt-1 relative group/info cursor-help w-fit">
                            <Calculator size={12} />
                            CR {matrix.compressionRatio}
                            <div className="absolute bottom-full left-0 mb-2 w-52 bg-slate-800 text-white text-[10px] p-2.5 rounded shadow-xl z-50 hidden group-hover/info:block pointer-events-none font-normal leading-relaxed">
                                <div className="font-bold mb-1 border-b border-slate-600 pb-1 flex justify-between">
                                    <span>Kompressionsrate (CR)</span>
                                </div>
                                <p className="mb-1"><span className="text-slate-400">Formel:</span> Kanallänge / Durchmesser</p>
                                <p className="text-slate-300">Beschreibt die Verdichtungsintensität im Presskanal.</p>
                                <div className="absolute -bottom-1 left-4 w-2 h-2 bg-slate-800 rotate-45"></div>
                            </div>
                        </div>

                         <p className="text-slate-500 text-xs mt-2 truncate">{matrix.description}</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100">
                     <div className="flex flex-col">
                        <span className="text-[10px] uppercase text-slate-400 font-bold">Durchmesser</span>
                        <span className="text-sm font-mono text-slate-700 font-medium flex items-center gap-1">
                             <Disc size={12} className="text-slate-400" /> {matrix.diameter} mm
                        </span>
                     </div>
                     <div className="flex flex-col">
                        <span className="text-[10px] uppercase text-slate-400 font-bold">Kanallänge</span>
                        <span className="text-sm font-mono text-slate-700 font-medium flex items-center gap-1">
                             <ArrowDownToLine size={12} className="text-slate-400" /> {matrix.channelLength} mm
                        </span>
                     </div>
                </div>
            </motion.div>
        ))}
        </AnimatePresence>
      </div>
    </div>
  );
};