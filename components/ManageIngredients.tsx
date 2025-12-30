import React, { useState } from 'react';
import { Ingredient } from '../types';
import { Trash2, Plus, Wheat, Droplets, Mountain, Feather, Dna, Package, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  ingredients: Ingredient[];
  onAdd: (ing: Ingredient) => void;
  onDelete: (id: string) => void;
}

const CategoryIcon: React.FC<{ category: string }> = ({ category }) => {
  switch (category) {
    case 'Getreide':
      return (
        <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center border border-amber-200">
          <Wheat size={20} />
        </div>
      );
    case 'Protein':
      return (
        <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center border border-indigo-200">
          <Dna size={20} />
        </div>
      );
    case 'Faser':
      return (
        <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center border border-emerald-200">
          <Feather size={20} />
        </div>
      );
    case 'Mineral':
      return (
        <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center border border-slate-200">
          <Mountain size={20} />
        </div>
      );
    case 'Flüssigkeit':
      return (
        <div className="w-10 h-10 rounded-lg bg-cyan-100 text-cyan-600 flex items-center justify-center border border-cyan-200">
          <Droplets size={20} />
        </div>
      );
    default:
      return (
        <div className="w-10 h-10 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center border border-purple-200">
          <Package size={20} />
        </div>
      );
  }
};

export const ManageIngredients: React.FC<Props> = ({ ingredients, onAdd, onDelete }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newIng, setNewIng] = useState<Partial<Ingredient>>({
    category: 'Getreide',
    form: 'Mehl/Pulver',
    protein: 0,
    fiber: 0,
    fat: 0,
    ash: 0
  });

  const handleSave = () => {
    if (!newIng.name || !newIng.category) return;
    
    const id = newIng.name.toLowerCase().replace(/[^a-z0-9]/g, '_') + '_' + Date.now();
    onAdd({
      id,
      name: newIng.name,
      category: newIng.category as any,
      form: newIng.form as any,
      protein: Number(newIng.protein),
      fiber: Number(newIng.fiber),
      fat: Number(newIng.fat),
      ash: Number(newIng.ash)
    });
    setNewIng({ 
        category: 'Getreide', 
        form: 'Mehl/Pulver', 
        protein: 0, fiber: 0, fat: 0, ash: 0, 
        name: '' 
    });
    setIsAdding(false);
  };

  const filteredIngredients = ingredients.filter(ing => 
    ing.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ing.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Rohstoffverwaltung</h2>
          <p className="text-slate-500">Datenbank der verfügbaren Komponenten bearbeiten.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
             <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Suchen..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
             </div>
            <button
            onClick={() => setIsAdding(true)}
            disabled={isAdding}
            className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-700 disabled:opacity-50 shadow-sm whitespace-nowrap"
            >
            <Plus size={18} /> Neuer Rohstoff
            </button>
        </div>
      </div>

      {isAdding && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-xl border border-emerald-100 shadow-lg mb-6 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
             <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                <Plus size={14} />
             </div>
             Neuen Rohstoff anlegen
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1">Name</label>
              <input 
                type="text" 
                value={newIng.name || ''} 
                onChange={e => setNewIng({...newIng, name: e.target.value})}
                className="w-full border border-slate-300 rounded p-2 focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="z.B. Weizenkleie"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Kategorie</label>
              <select 
                value={newIng.category}
                onChange={e => setNewIng({...newIng, category: e.target.value as any})}
                className="w-full border border-slate-300 rounded p-2 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
              >
                <option value="Getreide">Getreide</option>
                <option value="Protein">Protein</option>
                <option value="Faser">Faser</option>
                <option value="Mineral">Mineral</option>
                <option value="Flüssigkeit">Flüssigkeit</option>
                <option value="Sonstiges">Sonstiges</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Struktur/Form</label>
              <select 
                value={newIng.form}
                onChange={e => setNewIng({...newIng, form: e.target.value as any})}
                className="w-full border border-slate-300 rounded p-2 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
              >
                <option value="Mehl/Pulver">Mehl/Pulver</option>
                <option value="Granulat">Granulat</option>
                <option value="Fasrig/Geschnitten">Fasrig/Geschnitten</option>
                <option value="Grob">Grob</option>
                <option value="Flüssig">Flüssig</option>
              </select>
            </div>
            <div className="grid grid-cols-4 md:col-span-2 gap-2">
               <div>
                 <label className="block text-xs font-medium text-slate-500 mb-1" title="Rohprotein">XP %</label>
                 <input 
                   type="number" 
                   value={newIng.protein} 
                   onChange={e => setNewIng({...newIng, protein: parseFloat(e.target.value)})}
                   className="w-full border border-slate-300 rounded p-2 outline-none text-right focus:ring-2 focus:ring-emerald-500"
                 />
               </div>
               <div>
                 <label className="block text-xs font-medium text-slate-500 mb-1" title="Rohfaser">XF %</label>
                 <input 
                   type="number" 
                   value={newIng.fiber} 
                   onChange={e => setNewIng({...newIng, fiber: parseFloat(e.target.value)})}
                   className="w-full border border-slate-300 rounded p-2 outline-none text-right focus:ring-2 focus:ring-emerald-500"
                 />
               </div>
               <div>
                 <label className="block text-xs font-medium text-slate-500 mb-1" title="Rohfett">XL %</label>
                 <input 
                   type="number" 
                   value={newIng.fat} 
                   onChange={e => setNewIng({...newIng, fat: parseFloat(e.target.value)})}
                   className="w-full border border-slate-300 rounded p-2 outline-none text-right focus:ring-2 focus:ring-emerald-500"
                 />
               </div>
               <div>
                 <label className="block text-xs font-medium text-slate-500 mb-1" title="Rohasche">XA %</label>
                 <input 
                   type="number" 
                   value={newIng.ash} 
                   onChange={e => setNewIng({...newIng, ash: parseFloat(e.target.value)})}
                   className="w-full border border-slate-300 rounded p-2 outline-none text-right focus:ring-2 focus:ring-emerald-500"
                 />
               </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button onClick={() => setIsAdding(false)} className="text-slate-500 hover:bg-slate-50 px-4 py-2 rounded-lg transition-colors text-sm font-medium">Abbrechen</button>
            <button onClick={handleSave} className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 font-medium text-sm shadow-sm">Speichern</button>
          </div>
        </motion.div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-semibold tracking-wider">
            <tr>
              <th className="px-6 py-4 w-1/3">Rohstoff</th>
              <th className="px-6 py-4">Struktur</th>
              <th className="px-6 py-4 text-right text-slate-400" title="Rohprotein">XP %</th>
              <th className="px-6 py-4 text-right text-slate-400" title="Rohfaser">XF %</th>
              <th className="px-6 py-4 text-right text-slate-400" title="Rohfett">XL %</th>
              <th className="px-6 py-4 text-right text-slate-400" title="Rohasche">XA %</th>
              <th className="px-6 py-4 text-center"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <AnimatePresence>
            {filteredIngredients.map(ing => (
              <motion.tr 
                key={ing.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, height: 0 }}
                className="hover:bg-slate-50/80 transition-colors group"
              >
                <td className="px-6 py-3">
                    <div className="flex items-center gap-4">
                        <CategoryIcon category={ing.category} />
                        <div>
                            <div className="font-bold text-slate-800">{ing.name}</div>
                            <div className="text-xs font-medium text-slate-400 uppercase tracking-wide bg-slate-100 inline-block px-1.5 py-0.5 rounded mt-0.5">{ing.category}</div>
                        </div>
                    </div>
                </td>
                <td className="px-6 py-3 text-sm text-slate-600 font-medium">
                    {ing.form}
                </td>
                <td className="px-6 py-3 text-right font-mono text-slate-600">{ing.protein.toFixed(1)}</td>
                <td className="px-6 py-3 text-right font-mono text-slate-600">{ing.fiber.toFixed(1)}</td>
                <td className="px-6 py-3 text-right font-mono text-slate-600">{ing.fat.toFixed(1)}</td>
                <td className="px-6 py-3 text-right font-mono text-slate-600">{ing.ash.toFixed(1)}</td>
                <td className="px-6 py-3 text-center">
                  <button 
                    onClick={() => onDelete(ing.id)}
                    className="p-2 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </motion.tr>
            ))}
            </AnimatePresence>
          </tbody>
        </table>
        {filteredIngredients.length === 0 && (
          <div className="p-12 text-center flex flex-col items-center gap-3">
             <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                <Search size={24} />
             </div>
             <p className="text-slate-500 font-medium">Keine Rohstoffe gefunden.</p>
             {searchTerm && <button onClick={() => setSearchTerm('')} className="text-emerald-600 text-sm hover:underline">Suche zurücksetzen</button>}
          </div>
        )}
      </div>
    </div>
  );
};