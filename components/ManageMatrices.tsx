
import React, { useState } from 'react';
import { Matrix } from '../types';
import { Trash2, Plus, Disc, Calculator, Ruler, ArrowDownToLine, HelpCircle, Pencil, Save, X, Grip } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  matrices: Matrix[];
  onAdd: (m: Matrix) => void;
  onUpdate: (m: Matrix) => void;
  onDelete: (id: string) => void;
}

// Visual component to render the cross-section of the matrix die
const MatrixCrossSection: React.FC<{ diameter: number; length: number; rollerType?: 'Cylindrical' | 'Conical' }> = ({ diameter, length, rollerType }) => {
    // Scaling logic to fit within the SVG viewbox (48x48)
    const h = Math.min(42, Math.max(16, length * 1.2)); 
    const w = Math.min(24, Math.max(6, diameter * 2.5)); 
    const c = Math.min(w * 0.2, 3);
    const isConical = rollerType === 'Conical';

    return (
        <div className="w-16 h-16 bg-white rounded-lg border border-slate-200 flex items-center justify-center relative overflow-hidden group-hover:border-emerald-300 transition-colors shadow-sm">
            {/* Grid Background */}
            <div className="absolute inset-0 opacity-[0.08]" 
                 style={{ backgroundImage: 'linear-gradient(#0f172a 1px, transparent 1px), linear-gradient(90deg, #0f172a 1px, transparent 1px)', backgroundSize: '4px 4px' }}>
            </div>
            
            <svg width="48" height="48" viewBox="0 0 48 48" className="drop-shadow-sm z-10">
                <defs>
                    <linearGradient id="metalSurface" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#e2e8f0" />
                        <stop offset="20%" stopColor="#cbd5e1" />
                        <stop offset="50%" stopColor="#f1f5f9" />
                        <stop offset="80%" stopColor="#cbd5e1" />
                        <stop offset="100%" stopColor="#e2e8f0" />
                    </linearGradient>

                    <pattern id="hatchPat" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                        <line x1="0" y1="0" x2="0" y2="4" stroke="#94a3b8" strokeWidth="1" opacity="0.4" />
                    </pattern>

                    <linearGradient id="pressureGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.1" />
                        <stop offset="100%" stopColor="#ef4444" stopOpacity="0.2" />
                    </linearGradient>
                </defs>
                
                <g stroke="#475569" strokeWidth="1">
                    <path 
                        d={`M 2 ${24 - h/2} L ${24 - w/2} ${24 - h/2} L ${24 - w/2} ${24 + h/2} L 2 ${24 + h/2} Z`} 
                        fill="url(#metalSurface)" 
                    />
                    <path 
                        d={`M 2 ${24 - h/2} L ${24 - w/2} ${24 - h/2} L ${24 - w/2} ${24 + h/2} L 2 ${24 + h/2} Z`} 
                        fill="url(#hatchPat)" 
                    />

                    <path 
                        d={`M ${24 + w/2} ${24 - h/2} L 46 ${24 - h/2} L 46 ${24 + h/2} L ${24 + w/2} ${24 + h/2} Z`} 
                        fill="url(#metalSurface)" 
                    />
                    <path 
                        d={`M ${24 + w/2} ${24 - h/2} L 46 ${24 - h/2} L 46 ${24 + h/2} L ${24 + w/2} ${24 + h/2} Z`} 
                        fill="url(#hatchPat)" 
                    />
                </g>

                <path 
                    d={`
                       M ${24 - w/2} ${24 - h/2} L ${24 - w/2 + c} ${24 - h/2 + c*1.5}
                       M ${24 + w/2} ${24 - h/2} L ${24 + w/2 - c} ${24 - h/2 + c*1.5}
                    `}
                    stroke="#64748b" strokeWidth="0.5" fill="none"
                />

                <rect
                    x={24 - w/2 + 0.5}
                    y={24 - h/2}
                    width={w - 1}
                    height={h}
                    fill="url(#pressureGrad)"
                />

                <line 
                    x1="24" y1={24 - h/2 - 4} 
                    x2="24" y2={24 + h/2 + 4} 
                    stroke="#94a3b8" 
                    strokeWidth="1" 
                    strokeDasharray="4 2" 
                />

                {/* Roller Symbol above */}
                {isConical ? (
                    <path d="M 16 4 L 32 4 L 28 8 L 20 8 Z" fill="#94a3b8" opacity="0.5" />
                ) : (
                    <rect x="16" y="4" width="16" height="4" fill="#94a3b8" opacity="0.5" />
                )}

                <line x1={24 + w/2 + 4} y1={24 - h/2} x2={24 + w/2 + 4} y2={24 + h/2} stroke="#cbd5e1" strokeWidth="1" />
                <line x1={24 + w/2 + 2} y1={24 - h/2} x2={24 + w/2 + 6} y2={24 - h/2} stroke="#cbd5e1" strokeWidth="1" />
                <line x1={24 + w/2 + 2} y1={24 + h/2} x2={24 + w/2 + 6} y2={24 + h/2} stroke="#cbd5e1" strokeWidth="1" />
            </svg>
            
            <div className="absolute bottom-0.5 right-1 text-[8px] font-mono font-bold text-slate-400 bg-white/80 px-1 rounded">
                1:{length/diameter < 10 ? (length/diameter).toFixed(1) : Math.round(length/diameter)}
            </div>
        </div>
    );
};

// Animation Variants
const gridContainer = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

const gridItem = {
    hidden: { opacity: 0, scale: 0.9 },
    show: { opacity: 1, scale: 1 }
};


export const ManageMatrices: React.FC<Props> = ({ matrices, onAdd, onUpdate, onDelete }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<Partial<Matrix>>({
    diameter: 3.0,
    channelLength: 18,
    name: '',
    description: '',
    rollerType: 'Cylindrical'
  });

  const resetForm = () => {
    setFormData({ diameter: 3.0, channelLength: 18, name: '', description: '', rollerType: 'Cylindrical' });
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleEdit = (mat: Matrix) => {
    setFormData({ ...mat });
    setEditingId(mat.id);
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const compressionRatio = (formData.diameter && formData.channelLength) 
    ? `1:${(formData.channelLength / formData.diameter).toFixed(1).replace(/\.0$/, '')}` 
    : '-';

  const handleSave = () => {
    if (!formData.name || !formData.diameter || !formData.channelLength) return;
    
    const cr = `1:${(formData.channelLength / formData.diameter).toFixed(1).replace(/\.0$/, '')}`;
    
    if (editingId) {
        onUpdate({
            ...formData as Matrix,
            id: editingId,
            compressionRatio: cr
        });
    } else {
        const id = 'm_' + Date.now();
        onAdd({
            id,
            name: formData.name,
            diameter: Number(formData.diameter),
            channelLength: Number(formData.channelLength),
            compressionRatio: cr,
            description: formData.description || '',
            rollerType: formData.rollerType || 'Cylindrical'
        });
    }
    resetForm();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Matrizenverwaltung</h2>
          <p className="text-slate-500">Technische Konfiguration der Presswerkzeuge (Durchmesser & Kanallänge).</p>
        </div>
        <button
          onClick={() => { resetForm(); setIsFormOpen(true); }}
          disabled={isFormOpen && !editingId}
          className="bg-slate-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-slate-800 disabled:opacity-50"
        >
          <Plus size={18} /> Neue Matrize
        </button>
      </div>

      <AnimatePresence>
      {isFormOpen && (
         <motion.div 
            initial={{ opacity: 0, height: 0, overflow: 'hidden' }} 
            animate={{ opacity: 1, height: 'auto', overflow: 'visible' }} 
            exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
            className="bg-white p-6 rounded-xl border border-slate-200 shadow-lg mb-6"
          >
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm text-white ${editingId ? 'bg-amber-500' : 'bg-slate-900'}`}>
                    {editingId ? <Pencil size={14} /> : <Plus size={16} />}
                </div>
                {editingId ? 'Werkzeug bearbeiten' : 'Neues Werkzeug anlegen'}
            </h3>
            <div className="flex gap-6">
                {/* Live Preview */}
                <div className="w-32 flex flex-col items-center justify-center bg-slate-50 rounded-lg border border-slate-200 p-4">
                    <span className="text-xs font-bold text-slate-400 mb-2 uppercase">Vorschau</span>
                    <div className="scale-150">
                        <MatrixCrossSection 
                            diameter={formData.diameter || 3} 
                            length={formData.channelLength || 15}
                            rollerType={formData.rollerType} 
                        />
                    </div>
                    {/* CR Explanation Tooltip */}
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
                            value={formData.name || ''}
                            onChange={e => setFormData({...formData, name: e.target.value})}
                            className="w-full border border-slate-300 rounded p-2 focus:ring-2 focus:ring-slate-500 outline-none"
                            placeholder="z.B. Spezial 5mm"
                            autoFocus
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Bohrung / Durchmesser (mm)</label>
                        <input 
                            type="number" 
                            step="0.1"
                            value={formData.diameter}
                            onChange={e => setFormData({...formData, diameter: parseFloat(e.target.value)})}
                            className="w-full border border-slate-300 rounded p-2 outline-none"
                        />
                    </div>
                     <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Presskanallänge (mm)</label>
                        <input 
                            type="number" 
                            step="1"
                            value={formData.channelLength}
                            onChange={e => setFormData({...formData, channelLength: parseFloat(e.target.value)})}
                            className="w-full border border-slate-300 rounded p-2 outline-none"
                        />
                    </div>
                    
                    {/* Roller Type Selection */}
                    <div className="col-span-2">
                        <label className="block text-xs font-medium text-slate-500 mb-2">Walzentyp / Kinematik</label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => setFormData({...formData, rollerType: 'Cylindrical'})}
                                className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-all ${formData.rollerType === 'Cylindrical' ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-white hover:border-emerald-300'}`}
                            >
                                <div className="w-8 h-8 rounded bg-white border border-slate-200 flex items-center justify-center">
                                    <div className="w-5 h-3 bg-slate-400 rounded-sm"></div>
                                </div>
                                <div>
                                    <div className={`text-sm font-bold ${formData.rollerType === 'Cylindrical' ? 'text-emerald-900' : 'text-slate-700'}`}>Zylindrisch</div>
                                    <div className="text-[10px] text-slate-500">Standard, hohe Scherung</div>
                                </div>
                            </button>
                             <button
                                onClick={() => setFormData({...formData, rollerType: 'Conical'})}
                                className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-all ${formData.rollerType === 'Conical' ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-white hover:border-emerald-300'}`}
                            >
                                <div className="w-8 h-8 rounded bg-white border border-slate-200 flex items-center justify-center">
                                    <div className="w-5 h-3 bg-slate-400 rounded-sm" style={{clipPath: 'polygon(0% 0%, 100% 20%, 100% 80%, 0% 100%)'}}></div>
                                </div>
                                <div>
                                    <div className={`text-sm font-bold ${formData.rollerType === 'Conical' ? 'text-emerald-900' : 'text-slate-700'}`}>Konisch (Kronisch)</div>
                                    <div className="text-[10px] text-slate-500">Weniger Schlupf, schonend</div>
                                </div>
                            </button>
                        </div>
                    </div>

                    <div className="col-span-2">
                        <label className="block text-xs font-medium text-slate-500 mb-1">Beschreibung</label>
                        <input 
                            type="text" 
                            value={formData.description || ''}
                            onChange={e => setFormData({...formData, description: e.target.value})}
                            className="w-full border border-slate-300 rounded p-2 outline-none"
                            placeholder="Einsatzzweck..."
                        />
                    </div>
                </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-100">
                <button onClick={resetForm} className="text-slate-500 hover:bg-slate-100 px-4 py-2 rounded flex items-center gap-2">
                    <X size={16} /> Abbrechen
                </button>
                <button onClick={handleSave} className="bg-slate-900 text-white px-6 py-2 rounded hover:bg-slate-800 font-medium flex items-center gap-2">
                    <Save size={16} /> {editingId ? 'Änderungen speichern' : 'Speichern'}
                </button>
            </div>
          </motion.div>
      )}
      </AnimatePresence>

      <motion.div 
        variants={gridContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <AnimatePresence mode="popLayout">
        {matrices.map(matrix => (
            <motion.div
                layout
                variants={gridItem}
                key={matrix.id}
                whileHover={{ scale: 1.02, y: -5 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="bg-white border border-slate-200 rounded-xl p-4 relative group hover:shadow-md transition-shadow hover:border-emerald-200"
            >
                <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10 bg-white/80 backdrop-blur-sm rounded-lg p-1 shadow-sm border border-slate-100">
                    <button 
                        onClick={() => handleEdit(matrix)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                        title="Bearbeiten"
                    >
                        <Pencil size={16} />
                    </button>
                    <button 
                        onClick={() => onDelete(matrix.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Löschen"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>

                <div className="flex gap-4 mb-3">
                    <MatrixCrossSection 
                        diameter={matrix.diameter} 
                        length={matrix.channelLength} 
                        rollerType={matrix.rollerType} 
                    />
                    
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
                
                {/* Roller Type Indicator in Card */}
                <div className="absolute bottom-2 right-2 text-[9px] font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1">
                    <Grip size={10} />
                    {matrix.rollerType === 'Conical' ? 'Konisch' : 'Zylindrisch'}
                </div>
            </motion.div>
        ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
