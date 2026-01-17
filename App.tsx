import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { StepIngredients } from './components/StepIngredients';
import { StepMatrix } from './components/StepMatrix';
import { StepAnalysis } from './components/StepAnalysis';
import { ManageIngredients } from './components/ManageIngredients';
import { ManageMatrices } from './components/ManageMatrices';
import { Guide } from './components/Guide';
import { MixtureItem, Matrix, AppStep, AppView, Ingredient } from './types';
import { INGREDIENTS as DEFAULT_INGREDIENTS, MATRICES as DEFAULT_MATRICES } from './constants';
import { Menu, Box, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const App: React.FC = () => {
  // Global Data State with Persistence
  const [ingredients, setIngredients] = useState<Ingredient[]>(() => {
    const saved = localStorage.getItem('pp_ingredients');
    return saved ? JSON.parse(saved) : DEFAULT_INGREDIENTS;
  });

  const [matrices, setMatrices] = useState<Matrix[]>(() => {
    const saved = localStorage.getItem('pp_matrices');
    return saved ? JSON.parse(saved) : DEFAULT_MATRICES;
  });

  // Save to local storage whenever data changes
  useEffect(() => {
    localStorage.setItem('pp_ingredients', JSON.stringify(ingredients));
  }, [ingredients]);

  useEffect(() => {
    localStorage.setItem('pp_matrices', JSON.stringify(matrices));
  }, [matrices]);

  // Navigation State
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Wizard State
  const [step, setStep] = useState<AppStep>(AppStep.INGREDIENTS);
  const [mixture, setMixture] = useState<MixtureItem[]>([]);
  const [matrix, setMatrix] = useState<Matrix | null>(null);

  // Data Management Handlers
  const handleAddIngredient = (ing: Ingredient) => {
    setIngredients(prev => [...prev, ing]);
  };

  const handleUpdateIngredient = (updatedIng: Ingredient) => {
    setIngredients(prev => prev.map(ing => ing.id === updatedIng.id ? updatedIng : ing));
  };

  const handleDeleteIngredient = (id: string) => {
    if (confirm('Rohstoff wirklich löschen? Dies kann bestehende Mischungen beeinflussen.')) {
        setIngredients(prev => prev.filter(i => i.id !== id));
        // Remove from current mixture if present
        setMixture(prev => prev.filter(m => m.ingredientId !== id));
    }
  };

  const handleAddMatrix = (mat: Matrix) => {
    setMatrices(prev => [...prev, mat]);
  };

  const handleUpdateMatrix = (updatedMat: Matrix) => {
    setMatrices(prev => prev.map(m => m.id === updatedMat.id ? updatedMat : m));
    // Update selected matrix if it's the one being edited
    if (matrix?.id === updatedMat.id) {
        setMatrix(updatedMat);
    }
  };

  const handleDeleteMatrix = (id: string) => {
    if (confirm('Matrize löschen?')) {
        setMatrices(prev => prev.filter(m => m.id !== id));
        if (matrix?.id === id) setMatrix(null);
    }
  };

  // Wizard Navigation
  const handleNext = () => {
    if (step === AppStep.INGREDIENTS) setStep(AppStep.MATRIX);
    else if (step === AppStep.MATRIX) setStep(AppStep.ANALYSIS);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    if (step === AppStep.MATRIX) setStep(AppStep.INGREDIENTS);
    else if (step === AppStep.ANALYSIS) setStep(AppStep.MATRIX);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const handleReset = () => {
      setStep(AppStep.INGREDIENTS);
      setMixture([]);
      setMatrix(null);
  }

  const handleNavigate = (view: AppView) => {
    setCurrentView(view);
    setIsMobileMenuOpen(false); // Close menu on mobile after navigation
  };

  // Animation Variants
  const pageVariants = {
    initial: { opacity: 0, y: 10 },
    in: { opacity: 1, y: 0 },
    out: { opacity: 0, y: -10 }
  };

  const pageTransition = {
    type: "tween" as const,
    ease: "circOut" as const,
    duration: 0.4
  };

  const renderContent = () => {
    switch (currentView) {
      case 'guide':
        return (
            <motion.div key="guide" initial="initial" animate="in" exit="out" variants={pageVariants} transition={pageTransition}>
                <Guide />
            </motion.div>
        );
      case 'ingredients':
        return (
            <motion.div key="ingredients" initial="initial" animate="in" exit="out" variants={pageVariants} transition={pageTransition}>
                <ManageIngredients 
                    ingredients={ingredients} 
                    onAdd={handleAddIngredient} 
                    onUpdate={handleUpdateIngredient}
                    onDelete={handleDeleteIngredient} 
                />
            </motion.div>
        );
      case 'matrices':
        return (
            <motion.div key="matrices" initial="initial" animate="in" exit="out" variants={pageVariants} transition={pageTransition}>
                <ManageMatrices 
                    matrices={matrices} 
                    onAdd={handleAddMatrix} 
                    onUpdate={handleUpdateMatrix}
                    onDelete={handleDeleteMatrix} 
                />
            </motion.div>
        );
      case 'history':
        return (
            <motion.div key="history" initial="initial" animate="in" exit="out" variants={pageVariants} transition={pageTransition} className="text-center py-20">
                <h2 className="text-2xl font-bold text-slate-800">Verlauf</h2>
                <p className="text-slate-500">Diese Funktion folgt im nächsten Update.</p>
            </motion.div>
        );
      case 'dashboard':
      default:
        return (
           <motion.div key="dashboard" initial="initial" animate="in" exit="out" variants={pageVariants} transition={pageTransition} className="max-w-6xl mx-auto">
             {/* Progress Stepper */}
             <div className="mb-8 lg:mb-12 no-print overflow-x-auto">
                <div className="flex items-center justify-between relative min-w-[300px]">
                <div className="absolute left-0 top-1/2 w-full h-1 bg-slate-200 -z-10" />
                
                <StepIndicator number={1} label="Rezeptur" active={step >= 0} current={step === 0} />
                <StepIndicator number={2} label="Matrize" active={step >= 1} current={step === 1} />
                <StepIndicator number={3} label="Analyse" active={step >= 2} current={step === 2} />
                </div>
            </div>

            <div className="min-h-[600px]">
                <AnimatePresence mode="wait">
                    {step === AppStep.INGREDIENTS && (
                        <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}>
                            <StepIngredients 
                                availableIngredients={ingredients}
                                mixture={mixture} 
                                setMixture={setMixture} 
                                onNext={handleNext} 
                            />
                        </motion.div>
                    )}
                    
                    {step === AppStep.MATRIX && (
                        <motion.div key="step2" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}>
                            <StepMatrix 
                                availableMatrices={matrices}
                                selectedMatrix={matrix} 
                                onSelect={setMatrix} 
                                onNext={handleNext} 
                                onBack={handleBack} 
                            />
                        </motion.div>
                    )}
                    
                    {step === AppStep.ANALYSIS && matrix && (
                        <motion.div key="step3" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}>
                            <StepAnalysis 
                                ingredientsList={ingredients}
                                mixture={mixture} 
                                matrix={matrix}
                                availableMatrices={matrices}
                                onBack={handleBack}
                                onReset={handleReset}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
          </motion.div>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar 
        currentView={currentView} 
        onNavigate={handleNavigate} 
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
      
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-slate-900 h-16 z-40 flex items-center justify-between px-4 shadow-md no-print">
          <div className="flex items-center gap-2 text-white font-bold">
             <Box className="text-emerald-500" size={24} />
             <span className="leading-tight text-sm">Pressfähigkeits-<br/>analyse</span>
          </div>
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 text-slate-300 hover:text-white rounded-lg hover:bg-slate-800"
          >
              <Menu size={24} />
          </button>
      </div>
      
      <main className="flex-1 lg:ml-64 p-4 md:p-8 lg:p-12 min-h-screen pt-20 lg:pt-12 overflow-x-hidden">
        <AnimatePresence mode="wait">
            {renderContent()}
        </AnimatePresence>
      </main>
    </div>
  );
};

const StepIndicator: React.FC<{ number: number; label: string; active: boolean; current: boolean }> = ({ number, label, active, current }) => (
  <div className="flex flex-col items-center gap-2 bg-slate-50 px-2 md:px-4 z-10">
    <motion.div 
      initial={false}
      animate={{ 
          scale: current ? 1.1 : 1,
          backgroundColor: active ? '#0f172a' : '#e2e8f0',
          color: active ? '#ffffff' : '#64748b'
      }}
      className={`
        w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center font-bold text-xs md:text-sm shadow-sm
        ${current ? 'ring-4 ring-emerald-500/20' : ''}
      `}
    >
      {active && !current ? (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>✓</motion.div>
      ) : (
          number
      )}
    </motion.div>
    <span className={`text-[10px] md:text-xs font-semibold uppercase tracking-wider ${active ? 'text-slate-900' : 'text-slate-400'}`}>
      {label}
    </span>
  </div>
);

export default App;