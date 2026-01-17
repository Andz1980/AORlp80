
import React from 'react';
import { Matrix } from '../types';
import { motion } from 'framer-motion';
import { Settings, ArrowRight, ArrowLeft, Ruler, CheckCircle2 } from 'lucide-react';

interface Props {
  availableMatrices: Matrix[];
  selectedMatrix: Matrix | null;
  onSelect: (m: Matrix) => void;
  onNext: () => void;
  onBack: () => void;
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

// Reusing the visual logic locally for simplicity in this component
const MatrixVisual: React.FC<{ diameter: number; length: number; selected: boolean }> = ({ diameter, length, selected }) => {
    // Clamped values for visual scaling
    const h = Math.min(44, Math.max(12, length * 0.8)); 
    const w = Math.min(24, Math.max(4, diameter * 1.5)); 

    return (
        <div className={`w-20 h-20 rounded-xl border flex items-center justify-center relative overflow-hidden transition-colors ${selected ? 'bg-emerald-100 border-emerald-300' : 'bg-slate-100 border-slate-200'}`}>
             {/* Grid Background */}
             <div className="absolute inset-0 opacity-10" 
                 style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '4px 4px' }}>
            </div>

            <svg width="56" height="56" viewBox="0 0 48 48" className="drop-shadow-sm">
                <defs>
                    <linearGradient id={selected ? "steelSelected" : "steelNormal"} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={selected ? "#6ee7b7" : "#94a3b8"} />
                        <stop offset="50%" stopColor={selected ? "#a7f3d0" : "#cbd5e1"} />
                        <stop offset="100%" stopColor={selected ? "#6ee7b7" : "#94a3b8"} />
                    </linearGradient>
                </defs>
                <path
                  d={`M ${24 - w - 6} ${24 - h/2} L ${24 + w + 6} ${24 - h/2} L ${24 + w + 6} ${24 + h/2} L ${24 - w - 6} ${24 + h/2} Z`}
                  fill={`url(#${selected ? "steelSelected" : "steelNormal"})`}
                  stroke={selected ? "#059669" : "#475569"}
                  strokeWidth="1.5"
                />
                <rect
                    x={24 - w/2}
                    y={24 - h/2}
                    width={w}
                    height={h}
                    fill={selected ? "#ecfdf5" : "#f1f5f9"}
                    stroke={selected ? "#34d399" : "#64748b"}
                    strokeWidth="1"
                    strokeDasharray="2 2"
                />
            </svg>
        </div>
    );
};

export const StepMatrix: React.FC<Props> = ({ availableMatrices, selectedMatrix, onSelect, onNext, onBack }) => {
  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Matrizenauswahl</h2>
        <p className="text-slate-500">Wählen Sie die passende Pressmatrize für die Simulation.</p>
      </div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        {availableMatrices.map((matrix) => (
          <motion.div
            key={matrix.id}
            variants={item}
            whileHover={{ scale: 1.02, y: -5 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(matrix)}
            className={`cursor-pointer p-6 rounded-xl border-2 transition-all relative overflow-hidden ${
              selectedMatrix?.id === matrix.id
                ? 'border-emerald-500 bg-emerald-50 shadow-lg shadow-emerald-100/50 ring-2 ring-emerald-200 ring-offset-2'
                : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md'
            }`}
          >
            {/* Selection Badge */}
            {selectedMatrix?.id === matrix.id && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="absolute top-0 right-0 bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-bl-xl flex items-center gap-1.5 z-10 shadow-sm"
              >
                <CheckCircle2 size={14} />
                GEWÄHLT
              </motion.div>
            )}

            <div className="flex justify-between items-start mb-4">
               <MatrixVisual 
                    diameter={matrix.diameter} 
                    length={matrix.channelLength} 
                    selected={selectedMatrix?.id === matrix.id} 
               />
            </div>
            
            <h3 className="text-lg font-bold text-slate-900">{matrix.name}</h3>
            <p className="text-sm text-slate-500 mb-4">{matrix.description}</p>
            
            <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm font-medium text-slate-700">
              <div className="flex items-center gap-2">
                <Settings size={16} className="text-slate-400" />
                <span>Ø {matrix.diameter}mm</span>
              </div>
              <div className="flex items-center gap-2">
                <Ruler size={16} className="text-slate-400" />
                <span>L {matrix.channelLength}mm</span>
              </div>
              <div className="col-span-2 flex items-center gap-2 mt-2 pt-2 border-t border-slate-200/50">
                <span className="bg-slate-200 px-2 rounded text-xs text-slate-600 font-bold">CR</span>
                <span>{matrix.compressionRatio}</span>
              </div>
            </div>
          </motion.div>
        ))}
        {availableMatrices.length === 0 && (
            <div className="col-span-1 md:col-span-2 text-center py-12 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
                Keine Matrizen definiert. Bitte legen Sie unter "Matrizen" neue Werkzeuge an.
            </div>
        )}
      </motion.div>

      <div className="flex justify-between pt-8 border-t border-slate-200">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-6 py-3 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors"
        >
          <ArrowLeft size={18} /> Zurück
        </button>
        
        <motion.button
          onClick={onNext}
          disabled={!selectedMatrix}
          whileHover={selectedMatrix ? { scale: 1.05 } : {}}
          whileTap={selectedMatrix ? { scale: 0.95 } : {}}
          className={`flex items-center gap-2 px-8 py-3 rounded-lg font-semibold transition-all ${
            selectedMatrix
              ? 'bg-slate-900 text-white shadow-lg'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          Analyse starten <ArrowRight size={18} />
        </motion.button>
      </div>
    </div>
  );
};
