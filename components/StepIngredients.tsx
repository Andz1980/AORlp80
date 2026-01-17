
import React, { useMemo } from 'react';
import { Plus, Trash2, AlertTriangle, CheckCircle2, Scale } from 'lucide-react';
import { Ingredient, MixtureItem } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  availableIngredients: Ingredient[];
  mixture: MixtureItem[];
  setMixture: React.Dispatch<React.SetStateAction<MixtureItem[]>>;
  onNext: () => void;
}

// Animation Variants
const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.05
        }
    }
};

const itemVariants = {
    hidden: { opacity: 0, x: -10 },
    show: { opacity: 1, x: 0 }
};

export const StepIngredients: React.FC<Props> = ({ availableIngredients, mixture, setMixture, onNext }) => {
  const totalPercentage = useMemo(() => mixture.reduce((sum, item) => sum + item.percentage, 0), [mixture]);
  const isValid = Math.abs(totalPercentage - 100) < 0.1;

  const addIngredient = (id: string) => {
    if (mixture.find(m => m.ingredientId === id)) return;
    setMixture([...mixture, { ingredientId: id, percentage: 0 }]);
  };

  const removeIngredient = (id: string) => {
    setMixture(mixture.filter(m => m.ingredientId !== id));
  };

  const updatePercentage = (id: string, value: number) => {
    setMixture(mixture.map(m => m.ingredientId === id ? { ...m, percentage: value } : m));
  };

  const ingredientsToShow = availableIngredients.filter(i => !mixture.find(m => m.ingredientId === i.id));

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900">Rohstoffauswahl</h2>
          <p className="text-slate-500 text-sm">Definieren Sie die Rezeptur für die Analyse.</p>
        </div>
        <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            key={isValid ? 'valid' : 'invalid'}
            className="w-full md:w-auto text-left md:text-right bg-slate-50 p-3 rounded-lg md:bg-transparent md:p-0"
        >
          <div className="flex items-center justify-between md:justify-end gap-2 mb-1">
             <div className="text-xs md:text-sm font-medium text-slate-500">Gesamtanteil</div>
             <div className="text-[10px] font-bold bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Scale size={10} /> 100% ≙ 1 kg
             </div>
          </div>
          <div className={`text-2xl md:text-3xl font-mono font-bold flex items-center gap-2 ${isValid ? 'text-emerald-600' : 'text-amber-500'}`}>
            {totalPercentage.toFixed(1)}%
            {isValid ? 
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}><CheckCircle2 size={24} /></motion.div> : 
                <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, repeatDelay: 2 }}><AlertTriangle size={24} /></motion.div> 
            }
          </div>
        </motion.div>
      </div>

      {/* Progress Bar */}
      <div className="h-4 bg-slate-200 rounded-full overflow-hidden flex shadow-inner">
        <AnimatePresence>
        {mixture.map((item, idx) => {
           const ing = availableIngredients.find(i => i.id === item.ingredientId);
           const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-indigo-500', 'bg-rose-500'];
           return (
             <motion.div
               key={item.ingredientId}
               initial={{ width: 0 }}
               animate={{ width: `${item.percentage}%` }}
               exit={{ width: 0 }}
               transition={{ type: "spring", stiffness: 100, damping: 20 }}
               className={`${colors[idx % colors.length]}`}
               title={ing?.name}
             />
           );
        })}
        </AnimatePresence>
      </div>

      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8">
        {/* Selected List */}
        <div className="lg:col-span-8 space-y-4 order-1">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 md:p-6 min-h-[300px] md:min-h-[400px]">
            <div className="flex justify-between items-center mb-4">
                 <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Aktuelle Rezeptur</h3>
                 <span className="text-[10px] text-slate-400 hidden md:inline-block">Gewicht in Gramm (g) basiert auf 1 kg Batch</span>
            </div>
            
            <div className="space-y-4">
              <AnimatePresence>
                {mixture.length === 0 && (
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    className="text-center py-12 text-slate-400 italic bg-slate-50 rounded-lg border-2 border-dashed border-slate-100"
                  >
                    Keine Rohstoffe ausgewählt.
                    <br/><span className="text-sm">Bitte unten aus der Liste wählen.</span>
                  </motion.div>
                )}
                {mixture.map((item) => {
                  const ingredient = availableIngredients.find(i => i.id === item.ingredientId);
                  if (!ingredient) return null;
                  
                  return (
                    <motion.div
                      key={item.ingredientId}
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="bg-slate-50 p-4 rounded-lg border border-slate-100 group hover:border-emerald-200 transition-colors"
                    >
                      <div className="flex items-center gap-3 mb-3 md:mb-0">
                         <div className="w-8 h-8 rounded bg-slate-200 flex items-center justify-center font-bold text-slate-600 flex-shrink-0">
                            {ingredient.name.substring(0, 1)}
                         </div>
                         <div className="flex-1 min-w-0">
                             <div className="font-medium text-slate-900 truncate">{ingredient.name}</div>
                             <div className="text-xs text-slate-500 truncate">{ingredient.category}</div>
                         </div>
                         <button
                            onClick={() => removeIngredient(item.ingredientId)}
                            className="md:hidden p-2 text-red-400 hover:bg-red-50 rounded"
                         >
                            <Trash2 size={18} />
                         </button>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                             <input
                              type="range"
                              min="0"
                              max="100"
                              step="0.1"
                              value={item.percentage}
                              onChange={(e) => updatePercentage(item.ingredientId, parseFloat(e.target.value))}
                              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600 focus:outline-none touch-none"
                            />
                        </div>
                        
                        {/* Gram Display */}
                        <div className="hidden md:flex flex-col items-end justify-center w-16 opacity-60">
                             <span className="font-mono font-bold text-sm text-slate-600">{(item.percentage * 10).toFixed(0)}</span>
                             <span className="text-[10px] text-slate-400">g</span>
                        </div>

                        <div className="flex items-center gap-1 w-24 flex-shrink-0">
                            <input
                                type="number"
                                min="0"
                                max="100"
                                step="any"
                                value={item.percentage === 0 ? '' : item.percentage}
                                placeholder="0"
                                onChange={(e) => {
                                    const valStr = e.target.value;
                                    if (valStr === '') {
                                        updatePercentage(item.ingredientId, 0);
                                        return;
                                    }
                                    let val = parseFloat(valStr);
                                    if (isNaN(val)) return;
                                    if (val > 100) val = 100;
                                    if (val < 0) val = 0;
                                    updatePercentage(item.ingredientId, val);
                                }}
                                className="w-full text-right font-mono font-bold text-slate-900 text-lg bg-white border border-slate-300 rounded px-2 py-1 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                            />
                            <span className="text-slate-400 font-bold text-sm">%</span>
                        </div>
                         <button
                            onClick={() => removeIngredient(item.ingredientId)}
                            className="hidden md:block p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Available List */}
        <div className="lg:col-span-4 order-2 lg:order-2">
          <div className="bg-slate-900 rounded-xl shadow-lg p-6 text-slate-100 h-full lg:sticky lg:top-6">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Verfügbare Rohstoffe</h3>
            <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="space-y-2 overflow-y-auto max-h-[400px] lg:max-h-[60vh] pr-2 custom-scrollbar"
            >
              {ingredientsToShow.map(ing => (
                <motion.button
                  layout
                  variants={itemVariants}
                  key={ing.id}
                  onClick={() => addIngredient(ing.id)}
                  whileHover={{ scale: 1.02, backgroundColor: "rgba(30, 41, 59, 0.8)" }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full text-left p-3 rounded-lg bg-slate-800/50 transition-colors border border-transparent hover:border-slate-700 flex flex-col gap-2 group relative"
                >
                  <div className="flex justify-between items-center w-full">
                      <div>
                        <div className="font-medium group-hover:text-emerald-400 transition-colors">{ing.name}</div>
                        <div className="text-xs text-slate-500">{ing.category}</div>
                      </div>
                      <Plus size={20} className="text-slate-500 group-hover:text-emerald-400" />
                  </div>
                  
                  {/* Inline Stats */}
                  <div className="flex gap-3 text-[10px] text-slate-400 mt-1 border-t border-slate-700/50 pt-2 w-full">
                        <span className="flex gap-1"><span className="font-bold text-indigo-400">P:</span> {ing.protein}%</span>
                        <span className="flex gap-1"><span className="font-bold text-emerald-400">Fas:</span> {ing.fiber}%</span>
                        <span className="flex gap-1"><span className="font-bold text-amber-400">Fet:</span> {ing.fat}%</span>
                  </div>
                </motion.button>
              ))}
              {ingredientsToShow.length === 0 && (
                  <p className="text-slate-500 text-sm italic">Alle verfügbaren Rohstoffe wurden hinzugefügt.</p>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-6 border-t border-slate-200">
        <motion.button
          onClick={onNext}
          disabled={!isValid}
          whileHover={isValid ? { scale: 1.05 } : {}}
          whileTap={isValid ? { scale: 0.95 } : {}}
          className={`w-full md:w-auto px-8 py-3 rounded-lg font-semibold transition-all ${
            isValid
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          Weiter zur Matrize
        </motion.button>
      </div>
    </div>
  );
};
