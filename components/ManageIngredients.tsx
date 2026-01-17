
import React, { useState } from 'react';
import { Ingredient } from '../types';
import { Trash2, Plus, Wheat, Droplets, Mountain, Feather, Dna, Package, Search, Pencil, Save, Ruler } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  ingredients: Ingredient[];
  onAdd: (ing: Ingredient) => void;
  onUpdate: (ing: Ingredient) => void;
  onDelete: (id: string) => void;
}

const CategoryIcon: React.FC<{ category: string }> = ({ category }) => {
  switch (category) {
    case 'Getreide': return <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center border border-amber-200"><Wheat size={20} /></div>;
    case 'Protein': return <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center border border-indigo-200"><Dna size={20} /></div>;
    case 'Faser': return <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center border border-emerald-200"><Feather size={20} /></div>;
    case 'Mineral': return <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center border border-slate-200"><Mountain size={20} /></div>;
    case 'Flüssigkeit': return <div className="w-10 h-10 rounded-lg bg-cyan-100 text-cyan-600 flex items-center justify-center border border-cyan-200"><Droplets size={20} /></div>;
    default: return <div className="w-10 h-10 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center border border-purple-200"><Package size={20} /></div>;
  }
};

// Custom Visuals for Particle Structures
const ParticleIcon: React.FC<{ type: Ingredient['formType']; className?: string }> = ({ type, className = "w-6 h-6" }) => {
    const commonProps = {
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round" as "round",
        strokeLinejoin: "round" as "round",
        className
    };

    switch (type) {
        case 'Pulver':
            return (
                <svg {...commonProps} fill="currentColor" stroke="none">
                    <circle cx="4" cy="4" r="1.5" />
                    <circle cx="10" cy="5" r="1.5" />
                    <circle cx="16" cy="4" r="1.5" />
                    <circle cx="20" cy="8" r="1.5" />
                    <circle cx="6" cy="10" r="1.5" />
                    <circle cx="12" cy="11" r="1.5" />
                    <circle cx="18" cy="12" r="1.5" />
                    <circle cx="4" cy="16" r="1.5" />
                    <circle cx="10" cy="18" r="1.5" />
                    <circle cx="16" cy="17" r="1.5" />
                    <circle cx="20" cy="20" r="1.5" />
                </svg>
            );
        case 'Granulat':
            return (
                <svg {...commonProps}>
                    <path d="M5 5h4v4H5z" />
                    <path d="M14 4l3 3l-3 3l-3-3z" />
                    <path d="M5 14l2-2l2 2l-2 2z" />
                    <path d="M13 13h5v5h-5z" />
                </svg>
            );
        case 'Geschnitten':
            return (
                <svg {...commonProps}>
                    <line x1="4" y1="4" x2="10" y2="10" />
                    <line x1="14" y1="5" x2="20" y2="9" />
                    <line x1="5" y1="14" x2="11" y2="20" />
                    <line x1="12" y1="12" x2="18" y2="18" />
                    <line x1="16" y1="16" x2="20" y2="12" />
                    <line x1="3" y1="10" x2="7" y2="6" />
                </svg>
            );
        case 'Ganz':
            return (
                <svg {...commonProps}>
                    <circle cx="7" cy="7" r="4" />
                    <circle cx="16" cy="16" r="5" />
                    <circle cx="17" cy="6" r="3" />
                    <circle cx="6" cy="18" r="3" />
                </svg>
            );
        case 'Flüssig':
            return (
                <svg {...commonProps} fill="currentColor" stroke="none">
                    <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
                </svg>
            );
        case 'Manuell':
        default:
            return <Pencil className={className} />;
    }
};

const FormTypeOption: React.FC<{ 
    type: Ingredient['formType']; 
    selected: boolean; 
    onClick: () => void;
    label: string;
}> = ({ type, selected, onClick, label }) => (
    <div 
        onClick={onClick}
        className={`
            cursor-pointer rounded-lg border p-3 flex flex-col items-center justify-center gap-2 transition-all h-20
            ${selected 
                ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm ring-1 ring-emerald-200' 
                : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50'
            }
        `}
    >
        <div className={selected ? 'text-emerald-600' : 'text-slate-400'}>
            <ParticleIcon type={type} className="w-6 h-6" />
        </div>
        <div className="text-[10px] font-bold uppercase tracking-wide">{label}</div>
    </div>
);

export const ManageIngredients: React.FC<Props> = ({ ingredients, onAdd, onUpdate, onDelete }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState<Partial<Ingredient>>({
    category: 'Getreide',
    formType: 'Pulver',
    particleSize: 0.5,
    particleUnit: 'mm',
    protein: 0, fiber: 0, fat: 0, ash: 0, d50: 0.5
  });

  const resetForm = () => {
    setFormData({ 
        category: 'Getreide', 
        formType: 'Pulver',
        particleSize: 0.5,
        particleUnit: 'mm',
        protein: 0, fiber: 0, fat: 0, ash: 0, d50: 0.5, name: '' 
    });
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleEdit = (ing: Ingredient) => {
      setFormData({ ...ing });
      setEditingId(ing.id);
      setIsFormOpen(true);
  };

  const handleFormTypeChange = (type: Ingredient['formType']) => {
      let defaultSize = 0;
      let unit: 'mm' | 'cm' = 'mm';

      // Presets for quick selection
      switch(type) {
          case 'Pulver': defaultSize = 0.5; unit = 'mm'; break;
          case 'Granulat': defaultSize = 2.0; unit = 'mm'; break;
          case 'Geschnitten': defaultSize = 2.0; unit = 'cm'; break; // Default 2cm
          case 'Ganz': defaultSize = 6.0; unit = 'mm'; break; // e.g. corn
          case 'Flüssig': defaultSize = 0; unit = 'mm'; break;
          case 'Manuell': defaultSize = 0; unit = 'mm'; break;
      }

      setFormData(prev => ({ 
          ...prev, 
          formType: type,
          particleSize: defaultSize,
          particleUnit: unit,
          d50: unit === 'cm' ? defaultSize * 10 : defaultSize // Update technical d50 in mm
      }));
  };

  const handleManualSizeChange = (val: number) => {
      setFormData(prev => ({
          ...prev,
          particleSize: val,
          d50: prev.particleUnit === 'cm' ? val * 10 : val
      }));
  };

  const handleUnitToggle = (unit: 'mm' | 'cm') => {
      const currentSize = formData.particleSize || 0;
      setFormData(prev => ({
          ...prev,
          particleUnit: unit,
          d50: unit === 'cm' ? currentSize * 10 : currentSize
      }));
  };

  const handleSave = () => {
    if (!formData.name) return;
    
    // Ensure d50 is synced before save (redundancy check)
    const size = formData.particleSize || 0;
    const finalD50 = formData.particleUnit === 'cm' ? size * 10 : size;

    const payload = { ...formData, d50: finalD50 } as Ingredient;

    if (editingId) {
        onUpdate({ ...payload, id: editingId });
    } else {
        const id = formData.name.toLowerCase().replace(/[^a-z0-9]/g, '_') + '_' + Date.now();
        onAdd({ ...payload, id });
    }
    resetForm();
  };

  const filteredIngredients = ingredients.filter(ing => 
    ing.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Rohstoffverwaltung</h2>
          <p className="text-slate-500">Stammdaten mit Partikelstruktur (mm/cm) pflegen.</p>
        </div>
        <button onClick={() => { resetForm(); setIsFormOpen(true); }} className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-700 shadow-sm transition-colors">
          <Plus size={18} /> Neuer Rohstoff
        </button>
      </div>

      <AnimatePresence>
      {isFormOpen && (
        <motion.div initial={{ opacity: 0, y: -20, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} exit={{ opacity: 0, y: -20, height: 0 }} className="bg-white p-6 rounded-xl border border-emerald-100 shadow-lg mb-6 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Basic Info & Analysis */}
            <div className="lg:col-span-5 space-y-6">
                <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-500 uppercase">Identifikation</label>
                    <input type="text" placeholder="Bezeichnung (z.B. Weizen)" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" autoFocus />
                    <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value as any})} className="w-full border p-2.5 rounded-lg bg-slate-50 outline-none">
                        <option value="Getreide">Getreide</option>
                        <option value="Protein">Protein</option>
                        <option value="Faser">Faser</option>
                        <option value="Mineral">Mineral</option>
                        <option value="Flüssigkeit">Flüssigkeit</option>
                        <option value="Sonstiges">Sonstiges</option>
                    </select>
                </div>

                <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-500 uppercase flex justify-between">
                        <span>Analysewerte (%)</span>
                        <span className="text-emerald-600 font-medium">NIRS / Labor</span>
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-xs font-bold text-indigo-500">XP</span>
                            <input type="number" placeholder="0" value={formData.protein ?? ''} onChange={e => setFormData({...formData, protein: parseFloat(e.target.value)})} className="w-full border p-2 pl-10 rounded-lg outline-none focus:border-indigo-500" title="Rohprotein" />
                        </div>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-xs font-bold text-emerald-500">XF</span>
                            <input type="number" placeholder="0" value={formData.fiber ?? ''} onChange={e => setFormData({...formData, fiber: parseFloat(e.target.value)})} className="w-full border p-2 pl-10 rounded-lg outline-none focus:border-emerald-500" title="Rohfaser" />
                        </div>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-xs font-bold text-amber-500">XL</span>
                            <input type="number" placeholder="0" value={formData.fat ?? ''} onChange={e => setFormData({...formData, fat: parseFloat(e.target.value)})} className="w-full border p-2 pl-10 rounded-lg outline-none focus:border-amber-500" title="Rohfett" />
                        </div>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-500">XA</span>
                            <input type="number" placeholder="0" value={formData.ash ?? ''} onChange={e => setFormData({...formData, ash: parseFloat(e.target.value)})} className="w-full border p-2 pl-10 rounded-lg outline-none focus:border-slate-500" title="Rohasche" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Column: Physical Form & Size */}
            <div className="lg:col-span-7 space-y-6 border-t lg:border-t-0 lg:border-l border-slate-100 lg:pl-8 pt-6 lg:pt-0">
                <div className="space-y-4">
                    <label className="block text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                        <Ruler size={14} /> Physikalische Struktur
                    </label>
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                        <FormTypeOption 
                            type="Pulver" label="Pulver" 
                            selected={formData.formType === 'Pulver'} 
                            onClick={() => handleFormTypeChange('Pulver')}
                        />
                         <FormTypeOption 
                            type="Granulat" label="Granulat" 
                            selected={formData.formType === 'Granulat'} 
                            onClick={() => handleFormTypeChange('Granulat')}
                        />
                         <FormTypeOption 
                            type="Geschnitten" label="Häcksel" 
                            selected={formData.formType === 'Geschnitten'} 
                            onClick={() => handleFormTypeChange('Geschnitten')}
                        />
                         <FormTypeOption 
                            type="Ganz" label="Ganz" 
                            selected={formData.formType === 'Ganz'} 
                            onClick={() => handleFormTypeChange('Ganz')}
                        />
                        <FormTypeOption 
                            type="Flüssig" label="Flüssig" 
                            selected={formData.formType === 'Flüssig'} 
                            onClick={() => handleFormTypeChange('Flüssig')}
                        />
                        <FormTypeOption 
                            type="Manuell" label="Manuell" 
                            selected={formData.formType === 'Manuell'} 
                            onClick={() => handleFormTypeChange('Manuell')}
                        />
                    </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <div className="flex justify-between items-center mb-4">
                         <label className="text-xs font-bold text-slate-500 uppercase">Partikelgröße</label>
                         {/* Unit Toggle */}
                         <div className="flex bg-white rounded-lg border border-slate-200 p-0.5">
                             <button 
                                onClick={() => handleUnitToggle('mm')}
                                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${formData.particleUnit === 'mm' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                             >
                                 mm
                             </button>
                             <button 
                                onClick={() => handleUnitToggle('cm')}
                                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${formData.particleUnit === 'cm' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                             >
                                 cm
                             </button>
                         </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                         <div className="flex-1 relative">
                            <input 
                                type="number" 
                                step={formData.particleUnit === 'cm' ? 0.1 : 0.1} 
                                value={formData.particleSize || ''}
                                onChange={(e) => handleManualSizeChange(parseFloat(e.target.value))}
                                disabled={formData.formType !== 'Manuell'}
                                className={`
                                    w-full text-2xl font-mono font-bold bg-transparent border-b-2 outline-none py-1
                                    ${formData.formType !== 'Manuell' ? 'border-slate-200 text-slate-400' : 'border-emerald-500 text-slate-900'}
                                `}
                                placeholder="0.0"
                            />
                            <div className="absolute right-0 bottom-2 text-xs text-slate-400 font-medium">
                                Ø {formData.particleUnit}
                            </div>
                         </div>
                         
                         {/* Technical readout */}
                         <div className="text-right border-l pl-4 border-slate-200">
                             <div className="text-[10px] text-slate-400 uppercase">Intern (d50)</div>
                             <div className="text-sm font-mono text-slate-600">
                                 {(formData.d50 || 0).toFixed(2)} mm
                             </div>
                         </div>
                    </div>
                    {formData.formType !== 'Manuell' && (
                        <p className="text-[10px] text-slate-400 mt-2 italic flex items-center gap-1">
                            <Search size={10} />
                            Standardwert für {formData.formType}. Für exakte Werte "Manuell" wählen.
                        </p>
                    )}
                </div>
            </div>

          </div>

          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-slate-100">
            <button onClick={resetForm} className="text-slate-500 px-4 py-2 hover:bg-slate-50 rounded-lg transition-colors">Abbrechen</button>
            <button onClick={handleSave} className="bg-emerald-600 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-emerald-700 shadow-md transform active:scale-95 transition-all">
              <Save size={16} /> {editingId ? 'Änderungen speichern' : 'Rohstoff anlegen'}
            </button>
          </div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Ingredients Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex gap-4 bg-slate-50/50">
            <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                    type="text" 
                    placeholder="Rohstoff suchen..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                />
            </div>
        </div>
        <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs font-bold text-slate-500 uppercase">
            <tr>
              <th className="px-6 py-4">Rohstoff</th>
              <th className="px-6 py-4">Struktur</th>
              <th className="px-6 py-4 text-right">XP</th>
              <th className="px-6 py-4 text-right">XF</th>
              <th className="px-6 py-4 text-right">XL</th>
              <th className="px-6 py-4 text-right">Größe</th>
              <th className="px-6 py-4 text-center">Aktionen</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <AnimatePresence>
            {filteredIngredients.map((ing, index) => (
              <motion.tr 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: index * 0.05 }}
                key={ing.id} 
                className="hover:bg-slate-50 transition-colors"
              >
                <td className="px-6 py-3">
                  <div className="flex items-center gap-3">
                    <CategoryIcon category={ing.category} />
                    <span className="font-bold text-slate-800 text-sm">{ing.name}</span>
                  </div>
                </td>
                <td className="px-6 py-3">
                    <span className={`
                        inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border
                        ${ing.formType === 'Pulver' ? 'bg-slate-100 text-slate-600 border-slate-200' : ''}
                        ${ing.formType === 'Granulat' ? 'bg-amber-50 text-amber-700 border-amber-200' : ''}
                        ${ing.formType === 'Geschnitten' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : ''}
                        ${ing.formType === 'Ganz' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : ''}
                        ${ing.formType === 'Manuell' ? 'bg-white text-slate-500 border-slate-200' : ''}
                        ${ing.formType === 'Flüssig' ? 'bg-cyan-50 text-cyan-700 border-cyan-200' : ''}
                    `}>
                        <ParticleIcon type={ing.formType} className="w-3 h-3" />
                        {ing.formType || 'Unbekannt'}
                    </span>
                </td>
                <td className="px-6 py-3 text-right font-mono text-sm text-indigo-600 font-bold">{ing.protein}%</td>
                <td className="px-6 py-3 text-right font-mono text-sm text-emerald-600 font-bold">{ing.fiber}%</td>
                <td className="px-6 py-3 text-right font-mono text-sm text-amber-600 font-bold">{ing.fat}%</td>
                <td className="px-6 py-3 text-right">
                    <div className="font-mono text-sm font-medium text-slate-700">
                        {ing.particleSize ? ing.particleSize : (ing.d50 || 0)} 
                        <span className="text-slate-400 ml-0.5 text-xs">{ing.particleUnit || 'mm'}</span>
                    </div>
                </td>
                <td className="px-6 py-3 text-center">
                  <div className="flex justify-center gap-2">
                    <button onClick={() => handleEdit(ing)} className="p-2 text-slate-400 hover:text-indigo-600 bg-transparent hover:bg-indigo-50 rounded-lg transition-all"><Pencil size={16} /></button>
                    <button onClick={() => onDelete(ing.id)} className="p-2 text-slate-400 hover:text-red-600 bg-transparent hover:bg-red-50 rounded-lg transition-all"><Trash2 size={16} /></button>
                  </div>
                </td>
              </motion.tr>
            ))}
            </AnimatePresence>
            {filteredIngredients.length === 0 && (
                <tr>
                    <td colSpan={7} className="text-center py-12 text-slate-400 italic">
                        Keine Rohstoffe gefunden.
                    </td>
                </tr>
            )}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
};
