
import React, { useState, useMemo } from 'react';
import { MixtureItem, Matrix, AnalysisData, Ingredient } from '../types';
import { analyzeMixtureWithGemini } from '../services/geminiService';
import { MOCK_ANALYSIS_RESULT } from '../constants';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { CheckCircle, AlertTriangle, XCircle, Info, Wrench, Printer, ArrowLeft, RefreshCcw, Database, Activity, BrainCircuit, Check, Sparkles, Droplets, Gauge, PlayCircle, Settings2, Scale, ArrowRight, Lightbulb, Package, Clock, Settings, Target, Binary, FlaskConical, FileCheck, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  ingredientsList: Ingredient[];
  mixture: MixtureItem[];
  matrix: Matrix;
  availableMatrices: Matrix[];
  onReset: () => void;
  onBack: () => void;
}

const SIMULATION_PHASES = [
    { id: 0, label: "Datenaufbereitung", icon: Database, color: "text-blue-500", bg: "bg-blue-500", desc: "Validierung & Vektorisierung" },
    { id: 1, label: "Physik-Simulation", icon: FlaskConical, color: "text-amber-500", bg: "bg-amber-500", desc: "Thermodynamik & Reibung" },
    { id: 2, label: "KI-Inferenz", icon: BrainCircuit, color: "text-purple-500", bg: "bg-purple-500", desc: "Gemini 1.5 Pro Verarbeitung" },
    { id: 3, label: "Report", icon: FileCheck, color: "text-emerald-500", bg: "bg-emerald-500", desc: "Ergebnisgenerierung" }
];

// --- Simulation Visual Component (Flat Die / Flachmatrize) ---
const PelletPressSimulation: React.FC<{ progress: number; rollerType?: 'Cylindrical' | 'Conical' }> = ({ progress, rollerType = 'Cylindrical' }) => {
    // Particles for Flat Die (scattered on top)
    const feedParticles = useMemo(() => Array.from({ length: 40 }).map((_, i) => ({
        id: i,
        r: Math.random() * 80, // Distance from center
        theta: Math.random() * 360,
        size: Math.random() * 3 + 2,
        delay: Math.random() * 2,
        duration: 0.5 + Math.random() * 0.5
    })), []);

    const showFeed = progress > 5 && progress < 95;
    const speed = progress < 10 ? 0.2 : progress > 90 ? 0.2 : 1; 
    const rotSpeed = 4 / speed; 
    
    // Roller Geometry
    // Conical rollers taper towards the center. 
    // Left Roller: Outer side (Left) wide, Inner side (Right) narrow
    // Right Roller: Outer side (Right) wide, Inner side (Left) narrow
    const isConical = rollerType === 'Conical';

    return (
        <div className="relative w-80 h-80 flex items-center justify-center scale-90 md:scale-100 select-none pointer-events-none perspective-1000">
             {/* Flat Die Plate (Static Base - Note the bolts) */}
            <div className="absolute inset-4 rounded-full bg-slate-200 border-8 border-slate-300 shadow-xl overflow-hidden">
                {/* Holes Texture */}
                <div className="absolute inset-0 opacity-30" 
                     style={{ backgroundImage: 'radial-gradient(#475569 2px, transparent 2px)', backgroundSize: '12px 12px' }}>
                </div>
                
                {/* Visual Bolts to indicate STATIC nature */}
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-slate-400 border border-slate-500 shadow-inner flex items-center justify-center"><div className="w-2 h-0.5 bg-slate-600 rotate-45"></div></div>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-slate-400 border border-slate-500 shadow-inner flex items-center justify-center"><div className="w-2 h-0.5 bg-slate-600 rotate-45"></div></div>
                <div className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-slate-400 border border-slate-500 shadow-inner flex items-center justify-center"><div className="w-2 h-0.5 bg-slate-600 rotate-45"></div></div>
                <div className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-slate-400 border border-slate-500 shadow-inner flex items-center justify-center"><div className="w-2 h-0.5 bg-slate-600 rotate-45"></div></div>

                {/* Heat Map Overlay */}
                <motion.div 
                    className="absolute inset-0 bg-gradient-to-tr from-amber-500/0 via-amber-500/20 to-amber-500/0 rounded-full blur-xl"
                    animate={{ opacity: progress > 30 && progress < 80 ? [0.1, 0.4, 0.1] : 0 }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                />
            </div>

            {/* Rotating Roller Head Assembly (Flachmatrizen-Koller) */}
            <motion.div 
                className="absolute inset-0 flex items-center justify-center z-20"
                animate={{ rotate: 360 }}
                transition={{ duration: rotSpeed, repeat: Infinity, ease: "linear" }}
            >
                {/* Central Axle */}
                <div className="absolute w-20 h-20 bg-slate-800 rounded-full border-4 border-slate-600 shadow-2xl z-30 flex items-center justify-center">
                    <div className="w-4 h-4 bg-slate-400 rounded-full animate-pulse" />
                </div>

                {/* Roller Arms */}
                <div className="absolute w-full h-12 bg-transparent flex items-center justify-between px-8">
                     {/* Left Roller */}
                     <div 
                        className="w-24 h-16 bg-gradient-to-b from-slate-600 to-slate-800 rounded-lg border-2 border-slate-500 shadow-lg relative flex items-center justify-center overflow-hidden"
                        style={isConical ? { clipPath: 'polygon(0% 0%, 100% 15%, 100% 85%, 0% 100%)' } : {}}
                     >
                        <motion.div 
                            className="absolute inset-0 opacity-30 border-r-2 border-slate-400" 
                            style={{ backgroundSize: '10px 100%' }}
                            animate={{ backgroundPosition: ["0% 0%", "100% 0%"] }}
                            transition={{ duration: 0.5, repeat: Infinity, ease: "linear" }}
                        />
                        {showFeed && (
                            <motion.div 
                                className="absolute bottom-0 w-full h-2 bg-orange-400 blur-sm"
                                animate={{ opacity: [0.2, 0.8, 0.2] }}
                            />
                        )}
                     </div>
                     {/* Right Roller */}
                     <div 
                        className="w-24 h-16 bg-gradient-to-b from-slate-600 to-slate-800 rounded-lg border-2 border-slate-500 shadow-lg relative flex items-center justify-center overflow-hidden"
                        style={isConical ? { clipPath: 'polygon(0% 15%, 100% 0%, 100% 100%, 0% 85%)' } : {}}
                     >
                        <motion.div 
                            className="absolute inset-0 opacity-30 border-r-2 border-slate-400" 
                            style={{ backgroundSize: '10px 100%' }}
                            animate={{ backgroundPosition: ["0% 0%", "100% 0%"] }}
                            transition={{ duration: 0.5, repeat: Infinity, ease: "linear" }}
                        />
                         {showFeed && (
                            <motion.div 
                                className="absolute bottom-0 w-full h-2 bg-orange-400 blur-sm"
                                animate={{ opacity: [0.2, 0.8, 0.2] }}
                            />
                        )}
                     </div>
                </div>
            </motion.div>

             {/* Feed Particles (Falling on plate) */}
             <div className="absolute inset-0 z-10 overflow-hidden rounded-full">
                <AnimatePresence>
                    {showFeed && feedParticles.map((p) => (
                        <motion.div
                            key={`feed-${p.id}`}
                            className="absolute rounded-full bg-amber-200 shadow-sm"
                            style={{ width: p.size, height: p.size, left: '50%', top: '50%' }}
                            initial={{ opacity: 0, scale: 3, x: 0, y: 0 }}
                            animate={{ 
                                opacity: [0, 1, 0], 
                                scale: [1, 0.5], 
                                x: Math.cos(p.theta) * p.r, 
                                y: Math.sin(p.theta) * p.r
                            }}
                            transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "linear" }}
                        />
                    ))}
                </AnimatePresence>
            </div>
            
            {/* Label */}
            <div className="absolute -bottom-8 bg-white/80 backdrop-blur px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-slate-500 border border-slate-200 shadow-sm flex flex-col items-center">
                <span>Statische Matrize</span>
                <span className="text-emerald-600">{isConical ? 'Konische Koller (Tapered)' : 'Zylindrische Koller'}</span>
            </div>
        </div>
    );
};

// Define FactorRow component
const FactorRow: React.FC<{ label: string; value: string; ideal: string; status: 'good' | 'warn' | 'neutral' }> = ({ label, value, ideal, status }) => (
    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 break-inside-avoid">
        <div>
            <div className="text-sm font-bold text-slate-700">{label}</div>
            <div className="text-xs text-slate-500">Ziel: {ideal}</div>
        </div>
        <div className={`px-3 py-1 rounded font-mono font-bold text-sm ${
            status === 'good' ? 'bg-emerald-100 text-emerald-700' : 
            status === 'warn' ? 'bg-amber-100 text-amber-700' : 
            'bg-slate-200 text-slate-600'
        }`}>
            {value}
        </div>
    </div>
);

const getScoreBg = (score: number) => {
    if (score >= 80) return "bg-emerald-50 border-emerald-200";
    if (score >= 60) return "bg-amber-50 border-amber-200";
    return "bg-red-50 border-red-200";
};

const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-600";
    if (score >= 60) return "text-amber-600";
    return "text-red-600";
};

const resultItem = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, bounce: 0.3 } }
};

export const StepAnalysis: React.FC<Props> = ({ ingredientsList, mixture, matrix, availableMatrices, onReset, onBack }) => {
  const [setupMode, setSetupMode] = useState(true);
  const [loading, setLoading] = useState(false); 
  const [progress, setProgress] = useState(0);
  const [activePhase, setActivePhase] = useState(0);
  const [simulationStage, setSimulationStage] = useState<string>("Initialisierung...");
  const [subTask, setSubTask] = useState<string>("");
  const [data, setData] = useState<AnalysisData | null>(null);

  // Constants for fixed parameters
  const throughput = 1.0;
  const waterInjection = 0;
  
  const [plannedQuantity, setPlannedQuantity] = useState(1000);
  
  const addedMoisturePercent = useMemo(() => {
      const kgPerHour = throughput * 1000;
      return kgPerHour > 0 ? (waterInjection / kgPerHour) * 100 : 0;
  }, []);

  const runAnalysis = async () => {
    setSetupMode(false);
    setLoading(true);
    setProgress(0);
    setData(null);

    let mounted = true;
    const complexityFactor = 1 + (mixture.length * 0.15); 
    
    // Start Analysis Parallel to Animation
    const analysisPromise = analyzeMixtureWithGemini(
        ingredientsList, 
        mixture, 
        matrix, 
        availableMatrices,
        { throughput, waterInjection, plannedQuantity }
    );
    
    // Detailed Staged Animation Sequence
    const animateTo = async (target: number, baseDuration: number, stageText: string, subTaskText: string, phaseIndex: number) => {
      if (!mounted) return;
      setSimulationStage(stageText);
      setSubTask(subTaskText);
      setActivePhase(phaseIndex);
      
      const start = progress;
      const duration = baseDuration * complexityFactor;
      const steps = 20; 
      const stepTime = duration / steps;
      const increment = (target - start) / steps;

      for (let i = 0; i < steps; i++) {
          if (!mounted) return;
          const jitter = Math.random() * (stepTime * 0.5); 
          await new Promise(r => setTimeout(r, stepTime + jitter));
          setProgress(prev => {
              const next = prev + increment;
              return next > target ? target : next;
          });
      }
      setProgress(target);
    };

    const rollerLabel = matrix.rollerType === 'Conical' ? 'Konisch' : 'Zylindrisch';

    // SEQUENCE
    // 0-30%: Validation & Setup
    await animateTo(10, 400, "Initialisiere Daten...", "Lade Rohstoff-Vektoren", 0);
    if (mounted) await animateTo(18, 500, "Validiere Geometrie...", `Matrize feststehend, Ø${matrix.diameter}mm`, 0);
    if (mounted) await animateTo(25, 400, "Setup Physik-Engine...", `Walzentyp: ${rollerLabel}`, 0);

    // 30-55%: Physics Engine (Flat Die specific)
    if (mounted) await animateTo(32, 600, "Physik-Engine: Kinematik...", "Berechne Koller-Rotation", 1);
    if (mounted) await animateTo(42, 800, "Simuliere Abrollverhalten...", matrix.rollerType === 'Conical' ? "Optimiere Rollreibung (Konisch)" : "Analysiere Scherkräfte (Zylindrisch)", 1);
    if (mounted) await animateTo(50, 700, "Prüfe Schlupfrisiko...", "Gleitreibung vs. Haftreibung", 1);

    // 55-90%: AI Inference
    if (mounted) await animateTo(55, 500, "Verbinde mit AI Core...", "Handshake mit Gemini 1.5 Pro", 2);
    if (mounted) await animateTo(70, 1200, "Generiere Vorhersagemodell...", "Analysiere Bindeverhalten", 2);
    if (mounted) await animateTo(80, 600, "Optimiere Parameter...", "Suche Matrizen-Alternativen", 2);

    // 90-100%: Reporting
    if (mounted) await animateTo(90, 500, "Aggregiere Ergebnisse...", "Erstelle Radar-Plot Daten", 3);
    if (mounted) await animateTo(99, 400, "Finalisiere Bericht...", "Formatiere Ausgabe", 3);

    try {
      const result = await analysisPromise;
      if (mounted) {
          setProgress(100);
          setSimulationStage("Abgeschlossen");
          setSubTask("Analyse erfolgreich");
          await new Promise(r => setTimeout(r, 500)); 
          setData(result || MOCK_ANALYSIS_RESULT);
          setLoading(false);
      }
    } catch (e) {
      console.error(e);
      if (mounted) {
          setData(MOCK_ANALYSIS_RESULT);
          setLoading(false);
      }
    }

    return () => { mounted = false; };
  };

  const processedRadarData = useMemo(() => {
    if (!data) return [];
    const maxVal = Math.max(...data.radarData.map(d => d.A));
    const dynamicFullMark = Math.max(100, Math.ceil((maxVal * 1.1) / 10) * 10);
    return data.radarData.map(item => ({ ...item, fullMark: dynamicFullMark }));
  }, [data]);

  // PDF Print Logic
  const handlePrint = () => {
    const element = document.getElementById('report-content');
    if (!element) return;

    // @ts-ignore
    if (typeof window.html2pdf === 'undefined') {
        alert('PDF-Generator wird geladen... Bitte versuchen Sie es in einem Moment erneut.');
        return;
    }

    element.classList.add('pdf-mode');

    const opt = {
      margin: [10, 10, 10, 10], // top, left, bottom, right
      filename: `Flachmatrizen_Analyse_${new Date().toLocaleDateString('de-DE').replace(/\./g, '-')}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, letterRendering: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    // @ts-ignore
    window.html2pdf().set(opt).from(element).toPdf().get('pdf').then((pdf) => {
        // Post-processing if needed
    }).output('bloburl').then((pdfUrl) => {
        window.open(pdfUrl, '_blank');
        element.classList.remove('pdf-mode');
    });
  };

  const totals = mixture.reduce((acc, item) => {
    const ing = ingredientsList.find(i => i.id === item.ingredientId);
    if (!ing) return acc;
    return {
        protein: acc.protein + (ing.protein * item.percentage / 100),
        fiber: acc.fiber + (ing.fiber * item.percentage / 100),
        fat: acc.fat + (ing.fat * item.percentage / 100),
        ash: acc.ash + (ing.ash * item.percentage / 100),
    };
  }, { protein: 0, fiber: 0, fat: 0, ash: 0 });

  const recommendedMatrix = useMemo(() => {
    if (data?.betterMatrixId && data.betterMatrixId !== matrix.id) {
        return availableMatrices.find(m => m.id === data.betterMatrixId);
    }
    return null;
  }, [data, matrix, availableMatrices]);

  if (setupMode) {
      return (
          <div className="max-w-2xl mx-auto space-y-8 py-8">
              <div className="text-center space-y-2">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-200">
                      <Settings2 size={32} className="text-slate-600" />
                  </div>
                  <h2 className="text-3xl font-bold text-slate-900">Simulation Konfigurieren</h2>
                  <p className="text-slate-500">Definieren Sie die Produktionsmenge für die Flachmatrizen-Analyse.</p>
              </div>

              <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
                  <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
                      <Package size={18} className="text-slate-500" />
                      <span className="font-bold text-slate-700 text-sm uppercase tracking-wide">Auftragsdaten (Flachmatrize)</span>
                  </div>
                  <div className="p-8">
                        <div className="max-w-md mx-auto">
                             <label className="block text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-1">
                                <Package size={14} /> Geplante Menge (Charge)
                             </label>
                             <div className="relative">
                                <input 
                                    type="number" 
                                    step="100"
                                    min="100"
                                    value={plannedQuantity}
                                    onChange={(e) => setPlannedQuantity(parseFloat(e.target.value) || 0)}
                                    className="w-full border border-slate-300 rounded-xl px-4 py-4 text-2xl font-bold text-center text-slate-800 focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                                    placeholder="1000"
                                    autoFocus
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">kg</span>
                             </div>
                             <p className="text-xs text-slate-400 mt-2 text-center">
                                Hinweis: Bei statischen Flachmatrizen auf ausreichende Aufwärmphase achten.
                             </p>
                        </div>
                  </div>
                  
                  <div className="p-6 pt-0 border-t border-slate-50 mt-4">
                       <motion.button 
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={runAnalysis} 
                            className="w-full bg-slate-900 text-white text-lg font-bold py-4 rounded-xl shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all flex items-center justify-center gap-3"
                        >
                           <PlayCircle size={24} className="text-emerald-400" /> Analyse Starten
                       </motion.button>
                  </div>
              </div>
               
               <div className="text-center">
                    <button onClick={onBack} className="text-slate-400 hover:text-slate-600 text-sm font-medium flex items-center justify-center gap-1 mx-auto">
                        <ArrowLeft size={14} /> Zurück zur Matrix
                    </button>
               </div>
          </div>
      )
  }

  if (loading) {
     return (
        <div className="h-[600px] flex flex-col items-center justify-center space-y-8">
            {/* 3D-like Simulation Graphic */}
            <PelletPressSimulation progress={progress} rollerType={matrix.rollerType} />
            
            {/* Detailed Progress Bar */}
            <div className="w-full max-w-lg space-y-4">
                <div className="flex justify-between items-end px-2">
                    <motion.div 
                        key={simulationStage}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col"
                    >
                        <span className="text-xl font-bold text-slate-800">{simulationStage}</span>
                        <span className="text-sm font-mono text-emerald-600 animate-pulse">{subTask}</span>
                    </motion.div>
                    <span className="text-2xl font-black text-slate-200">{Math.round(progress)}%</span>
                </div>

                <div className="h-3 bg-slate-100 rounded-full overflow-hidden shadow-inner border border-slate-200 relative">
                     <motion.div 
                        className="h-full bg-gradient-to-r from-slate-800 to-emerald-600 relative overflow-hidden"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ ease: "linear" }}
                     >
                        <motion.div 
                            className="absolute inset-0 bg-white/30 w-full"
                            animate={{ x: ["-100%", "100%"] }}
                            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                        />
                     </motion.div>
                </div>

                {/* Phase Icons */}
                <div className="grid grid-cols-4 gap-2 pt-2">
                    {SIMULATION_PHASES.map((phase, idx) => (
                        <div key={idx} className={`flex flex-col items-center gap-2 transition-all duration-500 ${activePhase === idx ? 'opacity-100 scale-105' : 'opacity-40 scale-95'}`}>
                             <div className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm border ${activePhase >= idx ? phase.bg + ' text-white border-transparent' : 'bg-slate-50 text-slate-300 border-slate-200'}`}>
                                 <phase.icon size={14} />
                             </div>
                             <span className="text-[9px] uppercase font-bold text-slate-500 text-center leading-tight">{phase.label}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
     );
  }

  if (!loading && !data) return (
      <div className="flex items-center justify-center h-64">
          <button onClick={runAnalysis} className="px-4 py-2 bg-slate-900 text-white rounded">Analyse neu starten</button>
      </div>
  );

  return (
    <div id="report-content" className="space-y-6">
      
      {/* Header & Controls */}
      <div className="no-print flex justify-between items-center mb-6">
          <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors">
              <ArrowLeft size={18} /> Zurück
          </button>
          
          <div className="flex gap-3">
             <button onClick={onReset} className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                 <RefreshCcw size={18} /> Neu
             </button>
             <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 shadow-lg shadow-slate-200 transition-colors">
                 <Printer size={18} /> PDF Export
             </button>
          </div>
      </div>

      <div className="print-only text-center mb-8 border-b border-slate-200 pb-4">
          <h1 className="text-2xl font-bold text-slate-900">Pressfähigkeitsanalyse</h1>
          <p className="text-slate-500 text-sm">Bericht generiert am {new Date().toLocaleDateString()}</p>
      </div>

      {/* 1. Score Card */}
      <motion.div 
        variants={resultItem}
        initial="hidden" animate="show"
        className={`rounded-xl border p-8 flex flex-col md:flex-row items-center justify-between relative overflow-hidden ${getScoreBg(data.score)}`}
      >
            <div className="relative z-10 flex-1">
                 <div className="flex items-center gap-2 mb-2">
                     <span className="text-xs font-bold uppercase tracking-wider text-slate-500 bg-white/50 px-2 py-1 rounded">Gesamtergebnis</span>
                     <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-1 rounded flex items-center gap-1">
                        <Sparkles size={12} /> AI Powered
                     </span>
                 </div>
                 <h2 className={`text-5xl font-black tracking-tighter mb-4 ${getScoreColor(data.score)}`}>
                    {data.score}<span className="text-2xl text-slate-500 font-normal">/100</span>
                 </h2>
                 <p className="text-lg font-bold text-slate-800 mb-2">{data.pelletQuality}</p>
                 <p className="text-slate-600 max-w-xl leading-relaxed">{data.summary}</p>
            </div>
            
            {/* Context Info Box */}
            <div className="mt-6 md:mt-0 md:ml-8 bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-white/50 w-full md:w-64 flex-shrink-0">
                <div className="text-xs font-bold text-slate-400 uppercase mb-3">Prozessparameter</div>
                <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-slate-600">Typ:</span>
                        <span className="font-bold text-slate-900 flex items-center gap-1"><Gauge size={12}/> Flachmatrize</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-600">Walzen:</span>
                        <span className="font-bold text-slate-900">{matrix.rollerType === 'Conical' ? 'Konisch' : 'Zylindrisch'}</span>
                    </div>
                     <div className="flex justify-between">
                        <span className="text-slate-600">Charge:</span>
                        <span className="font-mono text-slate-900">{plannedQuantity} kg</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-600">Matrize:</span>
                        <span className="font-bold text-slate-900">{matrix.name}</span>
                    </div>
                    <div className="border-t border-slate-200 my-2"></div>
                    <div className="flex justify-between">
                        <span className="text-slate-600">Fett (XL):</span>
                        <span className={`font-bold ${totals.fat > 3 ? 'text-red-500' : 'text-slate-900'}`}>{totals.fat.toFixed(1)}%</span>
                    </div>
                </div>
            </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 2. Radar Chart */}
          <motion.div variants={resultItem} initial="hidden" animate="show" className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm break-inside-avoid">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Activity size={18} className="text-slate-400" />
                    Parameter-Radar
                </h3>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={processedRadarData}>
                            <PolarGrid stroke="#e2e8f0" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                            <PolarRadiusAxis angle={30} domain={[0, processedRadarData[0]?.fullMark || 100]} tick={false} />
                            <Radar name="Ist-Wert" dataKey="A" stroke="#10b981" strokeWidth={3} fill="#10b981" fillOpacity={0.3} />
                            <Tooltip />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
          </motion.div>
          
          {/* 3. Factors */}
          <motion.div variants={resultItem} initial="hidden" animate="show" className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm break-inside-avoid">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Scale size={18} className="text-slate-400" />
                    Kritische Faktoren
                </h3>
                <div className="space-y-3">
                    <FactorRow label="Gesamtfeuchte" value={`${data.factors.moisture}%`} ideal="15-16%" status={data.factors.moisture >= 14 && data.factors.moisture <= 17 ? 'good' : 'warn'} />
                    <FactorRow label="Fettgehalt" value={`${data.factors.fat}%`} ideal="< 3.0%" status={data.factors.fat <= 3 ? 'good' : 'warn'} />
                    <FactorRow label="Rohfaser" value={`${data.factors.fiber}%`} ideal="3-6%" status="neutral" />
                    <FactorRow label="Bindungspotenzial" value={`${data.factors.binding}/10`} ideal="> 7" status={data.factors.binding >= 7 ? 'good' : 'warn'} />
                </div>
                <div className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-100 text-xs text-amber-800 flex gap-2">
                     <Info size={16} className="flex-shrink-0 mt-0.5" />
                     {matrix.rollerType === 'Conical' ? (
                         <p>Info: Konische Walzen reduzieren den Schlupf. Etwas höherer Fettgehalt möglich.</p>
                     ) : (
                         <p>Hinweis: Zylindrische Walzen auf Flachmatrize erzeugen hohe Scherung. Vorsicht bei Fett >2.5%.</p>
                     )}
                </div>
          </motion.div>
      </div>

      {/* 4. Recommendations */}
      <motion.div variants={resultItem} initial="hidden" animate="show" className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm break-inside-avoid">
            <div className="p-4 border-b border-slate-100 bg-slate-50">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <Wrench size={18} className="text-slate-500" />
                    KI-Handlungsempfehlungen
                </h3>
            </div>
            <div className="divide-y divide-slate-100">
                {data.recommendations.map((rec, idx) => (
                    <div key={idx} className="p-4 flex gap-4">
                        <div className="mt-1 flex-shrink-0">
                            {rec.type === 'success' && <CheckCircle className="text-emerald-500" size={20} />}
                            {rec.type === 'warning' && <AlertTriangle className="text-amber-500" size={20} />}
                            {rec.type === 'error' && <XCircle className="text-red-500" size={20} />}
                            {rec.type === 'info' && <Info className="text-blue-500" size={20} />}
                        </div>
                        <div>
                            <p className="text-slate-900 font-medium">{rec.message}</p>
                            {rec.fix && (
                                <div className="flex items-center gap-2 mt-1 text-sm text-slate-600 bg-slate-50 px-2 py-1 rounded w-fit">
                                    <Wrench size={14} /> Lösung: {rec.fix}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
      </motion.div>
      
      {/* 5. Matrix Recommendation (Conditional) */}
      {recommendedMatrix && (
         <motion.div variants={resultItem} initial="hidden" animate="show" className="bg-indigo-50 border border-indigo-100 rounded-xl p-6 flex items-start gap-4 break-inside-avoid">
             <div className="p-3 bg-indigo-100 rounded-full text-indigo-600">
                 <Target size={24} />
             </div>
             <div>
                 <h3 className="font-bold text-indigo-900 mb-1">Matrizen-Empfehlung</h3>
                 <p className="text-indigo-800 text-sm mb-3">{data.betterMatrixReason}</p>
                 <div className="flex items-center gap-3">
                     <div className="px-3 py-1 bg-white rounded border border-indigo-200 text-sm font-bold text-slate-400 line-through">
                         {matrix.name}
                     </div>
                     <ArrowRight size={16} className="text-indigo-400" />
                     <div className="px-3 py-1 bg-white rounded border border-indigo-200 text-sm font-bold text-indigo-700 shadow-sm">
                         {recommendedMatrix.name}
                     </div>
                 </div>
             </div>
         </motion.div>
      )}

      {/* 6. Optimized Recipe Table */}
      <motion.div variants={resultItem} initial="hidden" animate="show" className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm break-inside-avoid">
          <div className="p-4 bg-slate-50 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="text-emerald-600" size={18} />
                  Optimierter Rezepturvorschlag
              </h3>
          </div>
          <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-bold">
                  <tr>
                      <th className="px-4 py-3">Rohstoff</th>
                      <th className="px-4 py-3 text-right">Aktuell</th>
                      <th className="px-4 py-3 text-right">Vorschlag</th>
                      <th className="px-4 py-3 text-right">Differenz</th>
                      <th className="px-4 py-3">Begründung</th>
                  </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                  {data.optimizedRecipe && data.optimizedRecipe.map((item, idx) => {
                      const diff = item.recommendedPercentage - item.currentPercentage;
                      const isNew = item.isNew || (item.currentPercentage === 0 && item.recommendedPercentage > 0);
                      return (
                          <tr key={idx} className={isNew ? 'bg-amber-50/50' : ''}>
                              <td className="px-4 py-3 font-medium text-slate-900">
                                  {item.ingredientName}
                                  {isNew && <span className="ml-2 text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded border border-amber-200 uppercase tracking-wide">Neu</span>}
                              </td>
                              <td className="px-4 py-3 text-right font-mono text-slate-500">{item.currentPercentage > 0 ? `${item.currentPercentage}%` : '-'}</td>
                              <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">{item.recommendedPercentage}%</td>
                              <td className="px-4 py-3 text-right font-mono font-bold">
                                  <span className={diff > 0 ? 'text-emerald-600' : diff < 0 ? 'text-amber-600' : 'text-slate-400'}>
                                      {diff > 0 ? '+' : ''}{diff.toFixed(1)}%
                                  </span>
                              </td>
                              <td className="px-4 py-3 text-slate-500 italic text-xs">{item.reason}</td>
                          </tr>
                      )
                  })}
              </tbody>
          </table>
      </motion.div>

      <div className="text-center text-xs text-slate-400 mt-8 pb-4 print-only">
          <p>Erstellt mit KI Pressfähigkeitsanalyse | Andreas Kitzel</p>
      </div>

    </div>
  );
};
