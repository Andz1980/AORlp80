import React, { useMemo } from 'react';
import { Plus, Trash2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Ingredient, MixtureItem } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  availableIngredients: Ingredient[];
  mixture: MixtureItem[];
  setMixture: React.Dispatch<React.SetStateAction<MixtureItem[]>>;
  onNext: () => void;
}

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
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Rohstoffauswahl</h2>
          <p className="text-slate-500">Definieren Sie die Rezeptur für die Analyse.</p>
        </div>
        <div className="text-right">
          <div className="text-sm font-medium text-slate-500 mb-1">Gesamtanteil</div>
          <div className={`text-3xl font-mono font-bold flex items-center gap-2 ${isValid ? 'text-emerald-600' : 'text-amber-500'}`}>
            {totalPercentage.toFixed(1)}%
            {isValid ? <CheckCircle2 size={24} /> : <AlertTriangle size={24} />}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-4 bg-slate-200 rounded-full overflow-hidden flex">
        {mixture.map((item, idx) => {
           const ing = availableIngredients.find(i => i.id === item.ingredientId);
           const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-indigo-500', 'bg-rose-500'];
           return (
             <motion.div
               key={item.ingredientId}
               initial={{ width: 0 }}
               animate={{ width: `${item.percentage}%` }}
               className={`${colors[idx % colors.length]}`}
               title={ing?.name}
             />
           );
        })}
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Selected List */}
        <div className="col-span-8 space-y-4">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 min-h-[400px]">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Aktuelle Rezeptur</h3>
            <div className="space-y-4">
              <AnimatePresence>
                {mixture.length === 0 && (
                  <div className="text-center py-12 text-slate-400 italic">
                    Keine Rohstoffe ausgewählt. Bitte rechts hinzufügen.
                  </div>
                )}
                {mixture.map((item) => {
                  const ingredient = availableIngredients.find(i => i.id === item.ingredientId);
                  if (!ingredient) return null;
                  
                  return (
                    <motion.div
                      key={item.ingredientId}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex items-center gap-4 bg-slate-50 p-4 rounded-lg border border-slate-100 group"
                    >
                      <div className="w-8 h-8 rounded bg-slate-200 flex items-center justify-center font-bold text-slate-600">
                        {ingredient.name.substring(0, 1)}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-slate-900">{ingredient.name}</div>
                        <div className="text-xs text-slate-500">{ingredient.category}</div>
                      </div>
                      <div className="w-48 px-4 flex items-center">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          step="0.1"
                          value={item.percentage}
                          onChange={(e) => updatePercentage(item.ingredientId, parseFloat(e.target.value))}
                          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                        />
                      </div>
                      <div className="w-24 flex items-center justify-end gap-1">
                        <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.1"
                            value={item.percentage}
                            onFocus={(e) => e.target.select()}
                            onChange={(e) => {
                                let val = parseFloat(e.target.value);
                                if (isNaN(val)) val = 0;
                                if (val > 100) val = 100;
                                if (val < 0) val = 0;
                                // Round to 1 decimal place to clean up input
                                val = Math.round(val * 10) / 10;
                                updatePercentage(item.ingredientId, val);
                            }}
                            className="w-20 text-right font-mono font-bold text-slate-700 bg-white border border-slate-200 rounded px-2 py-1 focus:ring-2 focus:ring-emerald-500 focus:outline-none shadow-sm"
                        />
                        <span className="text-slate-400 font-bold text-sm">%</span>
                      </div>
                      <button
                        onClick={() => removeIngredient(item.ingredientId)}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Available List */}
        <div className="col-span-4">
          <div className="bg-slate-900 rounded-xl shadow-lg p-6 text-slate-100 h-full sticky top-6">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Verfügbare Rohstoffe</h3>
            <div className="space-y-2 overflow-y-auto max-h-[60vh] pr-2 custom-scrollbar">
              {ingredientsToShow.map(ing => (
                <button
                  key={ing.id}
                  onClick={() => addIngredient(ing.id)}
                  className="w-full text-left p-3 rounded-lg hover:bg-slate-800 transition-all border border-transparent hover:border-slate-700 flex items-center justify-between group"
                >
                  <div>
                    <div className="font-medium">{ing.name}</div>
                    <div className="text-xs text-slate-500">{ing.category}</div>
                  </div>
                  <Plus size={18} className="text-slate-500 group-hover:text-emerald-400" />
                </button>
              ))}
              {ingredientsToShow.length === 0 && (
                  <p className="text-slate-500 text-sm italic">Alle verfügbaren Rohstoffe wurden hinzugefügt.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-6 border-t border-slate-200">
        <button
          onClick={onNext}
          disabled={!isValid}
          className={`px-8 py-3 rounded-lg font-semibold transition-all transform ${
            isValid
              ? 'bg-emerald-600 text-white hover:bg-emerald-700 hover:scale-105 shadow-lg shadow-emerald-200'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          Weiter zur Matrize
        </button>
      </div>
    </div>
  );
};