import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { StepIngredients } from './components/StepIngredients';
import { StepMatrix } from './components/StepMatrix';
import { StepAnalysis } from './components/StepAnalysis';
import { ManageIngredients } from './components/ManageIngredients';
import { ManageMatrices } from './components/ManageMatrices';
import { MixtureItem, Matrix, AppStep, AppView, Ingredient } from './types';
import { INGREDIENTS as DEFAULT_INGREDIENTS, MATRICES as DEFAULT_MATRICES } from './constants';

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

  // Wizard State
  const [step, setStep] = useState<AppStep>(AppStep.INGREDIENTS);
  const [mixture, setMixture] = useState<MixtureItem[]>([]);
  const [matrix, setMatrix] = useState<Matrix | null>(null);

  // Data Management Handlers
  const handleAddIngredient = (ing: Ingredient) => {
    setIngredients(prev => [...prev, ing]);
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
  };

  const handleBack = () => {
    if (step === AppStep.MATRIX) setStep(AppStep.INGREDIENTS);
    else if (step === AppStep.ANALYSIS) setStep(AppStep.MATRIX);
  };
  
  const handleReset = () => {
      setStep(AppStep.INGREDIENTS);
      setMixture([]);
      setMatrix(null);
  }

  const renderContent = () => {
    switch (currentView) {
      case 'ingredients':
        return <ManageIngredients ingredients={ingredients} onAdd={handleAddIngredient} onDelete={handleDeleteIngredient} />;
      case 'matrices':
        return <ManageMatrices matrices={matrices} onAdd={handleAddMatrix} onDelete={handleDeleteMatrix} />;
      case 'history':
        return (
            <div className="text-center py-20">
                <h2 className="text-2xl font-bold text-slate-800">Verlauf</h2>
                <p className="text-slate-500">Diese Funktion folgt im nächsten Update.</p>
            </div>
        );
      case 'dashboard':
      default:
        return (
           <div className="max-w-6xl mx-auto">
             {/* Progress Stepper */}
             <div className="mb-12 no-print">
                <div className="flex items-center justify-between relative">
                <div className="absolute left-0 top-1/2 w-full h-1 bg-slate-200 -z-10" />
                
                <StepIndicator number={1} label="Rezeptur" active={step >= 0} current={step === 0} />
                <StepIndicator number={2} label="Matrize" active={step >= 1} current={step === 1} />
                <StepIndicator number={3} label="Analyse" active={step >= 2} current={step === 2} />
                </div>
            </div>

            <div className="min-h-[600px]">
                {step === AppStep.INGREDIENTS && (
                <StepIngredients 
                    availableIngredients={ingredients}
                    mixture={mixture} 
                    setMixture={setMixture} 
                    onNext={handleNext} 
                />
                )}
                
                {step === AppStep.MATRIX && (
                <StepMatrix 
                    availableMatrices={matrices}
                    selectedMatrix={matrix} 
                    onSelect={setMatrix} 
                    onNext={handleNext} 
                    onBack={handleBack} 
                />
                )}
                
                {step === AppStep.ANALYSIS && matrix && (
                <StepAnalysis 
                    ingredientsList={ingredients}
                    mixture={mixture} 
                    matrix={matrix}
                    availableMatrices={matrices}
                    onBack={handleBack}
                    onReset={handleReset}
                />
                )}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar currentView={currentView} onNavigate={setCurrentView} />
      
      <main className="flex-1 ml-64 p-8 lg:p-12 overflow-y-auto h-screen">
        {renderContent()}
      </main>
    </div>
  );
};

const StepIndicator: React.FC<{ number: number; label: string; active: boolean; current: boolean }> = ({ number, label, active, current }) => (
  <div className="flex flex-col items-center gap-2 bg-slate-50 px-4">
    <div className={`
      w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300
      ${active ? 'bg-slate-900 text-white shadow-lg scale-110' : 'bg-slate-200 text-slate-500'}
      ${current ? 'ring-4 ring-emerald-500/20' : ''}
    `}>
      {number}
    </div>
    <span className={`text-xs font-semibold uppercase tracking-wider ${active ? 'text-slate-900' : 'text-slate-400'}`}>
      {label}
    </span>
  </div>
);

export default App;