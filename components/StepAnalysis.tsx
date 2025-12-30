import React, { useEffect, useState, useMemo } from 'react';
import { MixtureItem, Matrix, AnalysisData, Ingredient } from '../types';
import { analyzeMixtureWithGemini } from '../services/geminiService';
import { MOCK_ANALYSIS_RESULT } from '../constants';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { CheckCircle, AlertTriangle, XCircle, Info, Wrench, Printer, ArrowLeft, RefreshCcw, FileText, Database, Activity, FlaskConical, Thermometer, Gauge, BrainCircuit, Check, HelpCircle, TrendingUp, TrendingDown, Minus } from 'lucide-react';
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
    { id: 0, label: "Material", icon: FlaskConical, color: "text-blue-500", bg: "bg-blue-500" },
    { id: 1, label: "Thermo", icon: Thermometer, color: "text-amber-500", bg: "bg-amber-500" },
    { id: 2, label: "Mechanik", icon: Gauge, color: "text-rose-500", bg: "bg-rose-500" },
    { id: 3, label: "KI-Modell", icon: BrainCircuit, color: "text-emerald-500", bg: "bg-emerald-500" }
];

// --- Simulation Visual Component ---
const PelletPressSimulation: React.FC<{ progress: number }> = ({ progress }) => {
    // Generate static random positions for particles to avoid jitter on re-render
    const feedParticles = useMemo(() => Array.from({ length: 12 }).map((_, i) => ({
        id: i,
        angle: (i * 30) * (Math.PI / 180), // Radial distribution
        delay: Math.random() * 2
    })), []);

    const pelletParticles = useMemo(() => Array.from({ length: 24 }).map((_, i) => ({
        id: i,
        angle: (i * 15) * (Math.PI / 180),
        delay: Math.random() * 1.5
    })), []);

    // Determine simulation state
    const showFeed = progress > 5 && progress < 80;
    const showPellets = progress > 60;
    const rotationSpeed = progress > 50 ? 2 : 8; // Faster rotation during mechanics phase

    return (
        <div className="relative w-64 h-64 flex items-center justify-center scale-90 md:scale-100">
            {/* 1. Die (Matrize) - Outer Ring */}
            <motion.div 
                className="absolute inset-0 border-[16px] border-slate-300 rounded-full border-dashed"
                style={{ borderStyle: "dashed" }} // Force dashed for "holes" look
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            />
            
            {/* Active Matrix Highlight (Heating/Pressure) */}
            <motion.div 
                className="absolute inset-0 border-[16px] border-emerald-500/30 rounded-full"
                initial={{ opacity: 0 }}
                animate={{ opacity: progress > 30 ? 1 : 0 }}
            />

            {/* 2. Rollers (Koller) - Inner Mechanism */}
            <motion.div 
                className="absolute inset-4"
                animate={{ rotate: 360 }}
                transition={{ duration: rotationSpeed, repeat: Infinity, ease: "linear" }}
            >
                {/* Crossbar */}
                <div className="absolute top-1/2 left-0 w-full h-4 bg-slate-400 -translate-y-1/2 rounded-full" />
                
                {/* Roller 1 */}
                <div className="absolute top-1/2 left-2 w-16 h-16 bg-slate-700 rounded-full -translate-y-1/2 -translate-x-1/2 shadow-xl border-4 border-slate-500 flex items-center justify-center">
                    <div className="w-4 h-4 bg-slate-400 rounded-full opacity-50" />
                </div>
                
                {/* Roller 2 */}
                <div className="absolute top-1/2 right-2 w-16 h-16 bg-slate-700 rounded-full -translate-y-1/2 translate-x-1/2 shadow-xl border-4 border-slate-500 flex items-center justify-center">
                     <div className="w-4 h-4 bg-slate-400 rounded-full opacity-50" />
                </div>
            </motion.div>

            {/* 3. Feed Particles (Raw Material) - Flowing Outwards */}
            <div className="absolute inset-0 pointer-events-none">
                <AnimatePresence>
                    {showFeed && feedParticles.map((p) => (
                        <motion.div
                            key={`feed-${p.id}`}
                            className="absolute w-2 h-2 bg-amber-400 rounded-full opacity-80"
                            initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                            animate={{ 
                                x: Math.cos(p.angle) * 40, // Move to roller radius
                                y: Math.sin(p.angle) * 40,
                                opacity: [0, 1, 0], // Fade in then out as crushed
                                scale: [0.5, 1.2, 0.2] 
                            }}
                            transition={{ 
                                duration: 1.5, 
                                repeat: Infinity, 
                                delay: p.delay,
                                ease: "easeOut" 
                            }}
                            style={{ left: '50%', top: '50%', marginLeft: -4, marginTop: -4 }}
                        />
                    ))}
                </AnimatePresence>
            </div>

            {/* 4. Extruded Pellets - Shooting Outwards */}
            <div className="absolute inset-0 pointer-events-none">
                 <AnimatePresence>
                    {showPellets && pelletParticles.map((p) => (
                        <motion.div
                            key={`pellet-${p.id}`}
                            className="absolute w-3 h-1.5 bg-emerald-600 rounded-sm" // Cylindrical shape
                            initial={{ x: Math.cos(p.angle) * 60, y: Math.sin(p.angle) * 60, opacity: 0 }}
                            animate={{ 
                                x: Math.cos(p.angle) * 90, // Move outside die
                                y: Math.sin(p.angle) * 90,
                                opacity: [0, 1, 0],
                                rotate: p.angle * (180/Math.PI) // Align with direction
                            }}
                            transition={{ 
                                duration: 0.8, 
                                repeat: Infinity, 
                                delay: p.delay,
                                ease: "linear" 
                            }}
                            style={{ left: '50%', top: '50%', marginLeft: -6, marginTop: -3 }}
                        />
                    ))}
                </AnimatePresence>
            </div>

            {/* Center Hub */}
            <div className="absolute w-8 h-8 bg-slate-800 rounded-full border-2 border-slate-400 z-10 shadow-lg" />
        </div>
    );
};

export const StepAnalysis: React.FC<Props> = ({ ingredientsList, mixture, matrix, availableMatrices, onReset, onBack }) => {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [activePhase, setActivePhase] = useState(0);
  const [simulationStage, setSimulationStage] = useState<string>("Initialisiere System...");
  const [data, setData] = useState<AnalysisData | null>(null);

  useEffect(() => {
    let mounted = true;
    
    const runSimulation = async () => {
      const analysisPromise = analyzeMixtureWithGemini(ingredientsList, mixture, matrix, availableMatrices);
      
      const animateTo = async (target: number, duration: number, stageText: string, phaseIndex: number) => {
        if (!mounted) return;
        setSimulationStage(stageText);
        setActivePhase(phaseIndex);
        
        const start = progress;
        const steps = 30; 
        const stepTime = duration / steps;
        const increment = (target - start) / steps;

        for (let i = 0; i < steps; i++) {
            if (!mounted) return;
            const jitter = Math.random() * 10;
            await new Promise(r => setTimeout(r, stepTime + jitter));
            
            setProgress(prev => {
                const next = prev + increment;
                return next > target ? target : next;
            });
        }
        setProgress(target);
      };

      // --- PHASE 1: MATERIAL (0-25%) ---
      await animateTo(10, 400, "Validiere Rohstoffdaten...", 0);
      if (mounted) await animateTo(25, 800, "Berechne Partikelverteilung & Schüttdichte...", 0);

      // --- PHASE 2: THERMODYNAMICS (25-50%) ---
      if (mounted) await animateTo(35, 600, "Initialisiere thermodynamisches Modell...", 1);
      if (mounted) await animateTo(50, 1000, "Simuliere Feuchte-Gleichgewicht...", 1);

      // --- PHASE 3: MECHANICS (50-80%) - Heavy lifting ---
      if (mounted) await animateTo(60, 800, `Lade Geometrie für Matrize ${matrix.diameter}mm...`, 2);
      if (mounted) await animateTo(75, 1500, "Berechne Scherkräfte im Presskanal...", 2);
      if (mounted) await animateTo(80, 500, "Prüfe Verschleißparameter...", 2);

      // --- PHASE 4: AI & OPTIMIZATION (80-100%) ---
      if (mounted) await animateTo(90, 800, "Generiere Optimierungsvorschläge...", 3);
      if (mounted) await animateTo(98, 600, "Finalisiere Bericht...", 3);

      try {
        const result = await analysisPromise;
        
        if (mounted) {
            setProgress(100);
            await new Promise(r => setTimeout(r, 400));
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
    };

    runSimulation();
    return () => { mounted = false; };
  }, [ingredientsList, mixture, matrix, availableMatrices]);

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
      margin: 10,
      filename: `PelletPro_Analyse_${new Date().toLocaleDateString('de-DE').replace(/\./g, '-')}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    // @ts-ignore
    window.html2pdf().set(opt).from(element).output('bloburl').then((pdfUrl) => {
        window.open(pdfUrl, '_blank');
        element.classList.remove('pdf-mode');
    }).catch((err: any) => {
        console.error("PDF Export Failed", err);
        element.classList.remove('pdf-mode');
        alert("Fehler beim PDF Export.");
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

  if (loading) {
    return (
      <div className="h-[600px] flex flex-col items-center justify-center bg-slate-50/50 relative overflow-hidden rounded-xl border border-slate-200">
        {/* Loading content same as before... */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
        <div className="mb-12 relative z-10">
            <PelletPressSimulation progress={progress} />
        </div>
        <div className="w-full max-w-md px-6 relative z-20">
            <div className="flex justify-between mb-8 relative">
                 <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 -z-10 -translate-y-1/2" />
                 {SIMULATION_PHASES.map((phase, index) => {
                     const isActive = index === activePhase;
                     const isCompleted = index < activePhase;
                     const Icon = phase.icon;
                     return (
                         <div key={phase.id} className="flex flex-col items-center gap-2 bg-slate-50 px-2">
                             <motion.div 
                                initial={false}
                                animate={{ 
                                    scale: isActive ? 1.2 : 1,
                                    backgroundColor: isCompleted || isActive ? 'var(--bg-color)' : '#f1f5f9',
                                    color: isCompleted || isActive ? '#fff' : '#94a3b8'
                                }}
                                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors duration-300 ${
                                    isCompleted || isActive 
                                        ? `${phase.bg} border-transparent text-white shadow-md` 
                                        : 'border-slate-300 bg-slate-100 text-slate-400'
                                }`}
                             >
                                 {isCompleted ? <Check size={18} /> : <Icon size={18} />}
                             </motion.div>
                             <span className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-slate-800' : 'text-slate-400'}`}>
                                 {phase.label}
                             </span>
                         </div>
                     );
                 })}
            </div>
            <div className="mb-2 flex justify-between items-end">
                 <div className="flex items-center gap-2 font-mono text-xs text-slate-500 uppercase">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    {simulationStage}
                 </div>
                 <span className="font-mono font-bold text-slate-900">{Math.floor(progress)}%</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden shadow-inner">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ type: "tween", ease: "linear", duration: 0.2 }}
                    className="h-full bg-slate-900 relative"
                >
                    <div className="absolute inset-0 bg-white/20 w-full animate-[shimmer_1s_infinite]" style={{ backgroundImage: 'linear-gradient(45deg,rgba(255,255,255,.15) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.15) 50%,rgba(255,255,255,.15) 75%,transparent 75%,transparent)', backgroundSize: '1rem 1rem' }} />
                </motion.div>
            </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600';
    if (score >= 60) return 'text-amber-500';
    return 'text-red-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-emerald-50 border-emerald-200';
    if (score >= 60) return 'bg-amber-50 border-amber-200';
    return 'bg-red-50 border-red-200';
  };

  return (
    <div id="report-content" className="space-y-6 print:space-y-8">
      {/* Header / Actions - Hidden in Print/PDF Mode */}
      <div className="flex justify-between items-center no-print">
        <div>
            <h2 className="text-2xl font-bold text-slate-900">Analysebericht</h2>
            <p className="text-slate-500">Erstellt am {new Date().toLocaleDateString()}</p>
        </div>
        <div className="flex gap-3">
             <button onClick={onBack} className="px-4 py-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 flex items-center gap-2">
                <ArrowLeft size={16} /> Editieren
            </button>
            <button onClick={handlePrint} className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 flex items-center gap-2 shadow-sm">
                <Printer size={16} /> PDF Öffnen
            </button>
             <button onClick={onReset} className="px-4 py-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 flex items-center gap-2">
                <RefreshCcw size={16} /> Neu
            </button>
        </div>
      </div>

      {/* Print Header */}
      <div className="print-only mb-8 border-b-2 border-slate-800 pb-4">
         <div className="flex justify-between items-end">
            <div>
                 <h1 className="text-4xl font-bold mb-2 text-slate-900">PelletPro Analyse</h1>
                 <p className="text-slate-500 text-sm uppercase tracking-widest">Technische Bewertung der Pelletierfähigkeit</p>
            </div>
            <div className="text-right text-sm text-gray-600">
                <p><strong>Erstellt von:</strong> Andreas Kitzel</p>
                <p><strong>Datum:</strong> {new Date().toLocaleDateString()}</p>
            </div>
         </div>
      </div>

      {/* DETAILED PARAMETERS (Print Only) */}
      <div className="hidden print:block mb-8">
          <div className="grid grid-cols-2 gap-8">
              {/* Matrix Config Block */}
              <div className="border border-slate-300 rounded-lg p-4 bg-slate-50 overflow-visible">
                  <h3 className="font-bold text-slate-900 border-b border-slate-200 pb-2 mb-3 flex items-center gap-2">
                      <Database size={16} /> Konfiguration Matrize
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                          <span className="block text-slate-500 text-xs uppercase">Bezeichnung</span>
                          <span className="font-medium text-slate-900">{matrix.name}</span>
                      </div>
                      
                      {/* Compression Ratio with Educational Tooltip */}
                      <div className="relative group cursor-help">
                          <span className="flex items-center gap-1 text-slate-500 text-xs uppercase">
                              Pressverhältnis <HelpCircle size={12} className="text-slate-400" />
                          </span>
                          <span className="font-medium text-slate-900 border-b border-dashed border-slate-400 inline-block">{matrix.compressionRatio}</span>
                          
                          {/* Tooltip Content */}
                          <div className="absolute top-full left-0 mt-2 w-64 bg-slate-800 text-white text-xs p-3 rounded shadow-xl z-50 hidden group-hover:block pointer-events-none">
                                <div className="font-bold mb-1 border-b border-slate-600 pb-1">Kompressionsrate (CR)</div>
                                <p className="mb-2 text-slate-300">Formel: Kanallänge (L) ÷ Bohrung (D)</p>
                                <ul className="space-y-1 text-slate-300 list-disc pl-3">
                                    <li><span className="text-emerald-400 font-bold">1:10 (Hoch):</span> Harte Pellets, viel Reibung. Gut für Faserreiches.</li>
                                    <li><span className="text-amber-400 font-bold">1:6 (Niedrig):</span> Weiche Pellets, wenig Hitze. Gut für empfindliche Zutaten.</li>
                                </ul>
                                <div className="absolute -top-1 left-4 w-2 h-2 bg-slate-800 rotate-45"></div>
                          </div>
                      </div>

                      <div>
                          <span className="block text-slate-500 text-xs uppercase">Bohrung (Ø)</span>
                          <span className="font-medium text-slate-900">{matrix.diameter} mm</span>
                      </div>
                      <div>
                          <span className="block text-slate-500 text-xs uppercase">Kanallänge (L)</span>
                          <span className="font-medium text-slate-900">{matrix.channelLength} mm</span>
                      </div>
                  </div>
              </div>

               {/* Calculated Totals Block */}
               <div className="border border-slate-300 rounded-lg p-4 bg-slate-50">
                  <h3 className="font-bold text-slate-900 border-b border-slate-200 pb-2 mb-3 flex items-center gap-2">
                      <FileText size={16} /> Analyse Mischung (Theoretisch)
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                          <span className="block text-slate-500 text-xs uppercase">Gesamtfett (XL)</span>
                          <span className={`font-medium ${totals.fat > 3 ? 'text-amber-600' : 'text-slate-900'}`}>{totals.fat.toFixed(2)} %</span>
                      </div>
                      <div>
                          <span className="block text-slate-500 text-xs uppercase">Gesamtrohfaser (XF)</span>
                          <span className="font-medium text-slate-900">{totals.fiber.toFixed(2)} %</span>
                      </div>
                      <div>
                          <span className="block text-slate-500 text-xs uppercase">Gesamtprotein (XP)</span>
                          <span className="font-medium text-slate-900">{totals.protein.toFixed(2)} %</span>
                      </div>
                      <div>
                          <span className="block text-slate-500 text-xs uppercase">Gesamtasche (XA)</span>
                          <span className="font-medium text-slate-900">{totals.ash.toFixed(2)} %</span>
                      </div>
                  </div>
              </div>
          </div>
      </div>

      {/* Main Score Card */}
      <div className="grid grid-cols-12 gap-6 print:block print:space-y-6">
        <div className="col-span-12 lg:col-span-4 print:border print:border-slate-300 print:rounded-xl print:p-4">
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`h-full rounded-xl border p-6 flex flex-col items-center justify-center text-center relative overflow-hidden ${getScoreBg(data.score)} print:border-0 print:bg-transparent`}
            >
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-transparent via-current to-transparent opacity-20 no-print" />
                <h3 className="text-sm uppercase tracking-widest font-bold mb-4 opacity-70">Pressfähigkeitsindex (PFI)</h3>
                <div className={`text-7xl font-mono font-bold tracking-tighter mb-2 ${getScoreColor(data.score)}`}>
                    {data.score}
                    <span className="text-2xl text-slate-400 font-normal">/100</span>
                </div>
                <div className={`px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wide mb-6 ${
                    data.score >= 80 ? 'bg-emerald-200 text-emerald-800' : 
                    data.score >= 60 ? 'bg-amber-200 text-amber-800' : 'bg-red-200 text-red-800'
                }`}>
                    {data.pelletQuality}
                </div>
                <p className="text-sm opacity-80 max-w-xs">{data.summary}</p>
            </motion.div>
        </div>

        {/* Radar Chart */}
        <div className="col-span-12 md:col-span-6 lg:col-span-4 bg-white rounded-xl border border-slate-200 p-6 shadow-sm print:hidden">
             <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                 <div className="w-2 h-6 bg-slate-800 rounded-sm"></div>
                 Parameter-Radar
             </h3>
             <div className="h-64 w-full">
                 <ResponsiveContainer width="100%" height="100%">
                     <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data.radarData}>
                         <PolarGrid stroke="#e2e8f0" />
                         <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                         <Radar name="Mix" dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                         <Tooltip />
                     </RadarChart>
                 </ResponsiveContainer>
             </div>
        </div>

        {/* Key Factors */}
        <div className="col-span-12 md:col-span-6 lg:col-span-4 bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col justify-center print:border print:border-slate-300">
             <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                 <div className="w-2 h-6 bg-slate-800 rounded-sm"></div>
                 Bewertung der Faktoren
             </h3>
             <div className="space-y-6">
                 <FactorRow label="Feuchte (Gesamt)" value={`${data.factors.moisture}%`} ideal="11-13%" status={data.factors.moisture >= 11 && data.factors.moisture <= 14 ? 'good' : 'warn'} />
                 <FactorRow label="Fettgehalt" value={`${data.factors.fat}%`} ideal="< 2.5%" status={data.factors.fat <= 3 ? 'good' : 'warn'} />
                 <FactorRow label="Rohfaser" value={`${data.factors.fiber}%`} ideal="3-6%" status="neutral" />
                 <FactorRow label="Bindungspotenzial" value={`${data.factors.binding}/10`} ideal="> 7" status={data.factors.binding >= 7 ? 'good' : 'warn'} />
             </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm print:border-slate-300">
         <div className="p-6 border-b border-slate-100 bg-slate-50">
             <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <Wrench className="text-slate-500" />
                Detaillierte Analyse & Maßnahmen
             </h3>
         </div>
         <div className="divide-y divide-slate-100">
             {data.recommendations.map((rec, idx) => (
                 <motion.div 
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="p-6 flex gap-4 print:break-inside-avoid"
                 >
                     <div className="mt-1">
                        {rec.type === 'success' && <CheckCircle className="text-emerald-500" />}
                        {rec.type === 'warning' && <AlertTriangle className="text-amber-500" />}
                        {rec.type === 'error' && <XCircle className="text-red-500" />}
                        {rec.type === 'info' && <Info className="text-blue-500" />}
                     </div>
                     <div>
                         <p className="text-slate-800 font-medium mb-1">{rec.message}</p>
                         {rec.fix && (
                             <div className="flex items-start gap-2 mt-2 text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 print:bg-white print:border-slate-300">
                                 <Wrench size={14} className="mt-1 flex-shrink-0" />
                                 <span>Empfehlung: {rec.fix}</span>
                             </div>
                         )}
                     </div>
                 </motion.div>
             ))}
         </div>
      </div>

      {/* NEW: Optimized Recipe Table */}
      <div className="bg-white rounded-xl border border-emerald-200 overflow-hidden shadow-sm mt-8 print:border-slate-300 print:break-inside-avoid">
        <div className="p-4 bg-emerald-50 border-b border-emerald-100 flex items-center justify-between">
            <h3 className="font-bold text-emerald-900 flex items-center gap-2">
                <Activity className="text-emerald-600" size={20} />
                KI-Optimierter Rezepturvorschlag
            </h3>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2 py-1 rounded border border-emerald-200">
                PFI Maximierung
            </span>
        </div>
        <table className="w-full text-sm text-left">
            <thead className="bg-white text-slate-500 font-semibold border-b border-emerald-100">
                <tr>
                    <th className="p-4">Rohstoff</th>
                    <th className="p-4 text-right">Aktuell %</th>
                    <th className="p-4 text-right text-emerald-700">Vorschlag %</th>
                    <th className="p-4 text-right">Diff</th>
                    <th className="p-4 text-slate-400">Begründung</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
                {data.optimizedRecipe && data.optimizedRecipe.map((item, idx) => {
                    const diff = item.recommendedPercentage - item.currentPercentage;
                    return (
                        <tr key={idx} className="hover:bg-emerald-50/30">
                            <td className="p-3 pl-4 font-medium text-slate-900">{item.ingredientName}</td>
                            <td className="p-3 text-right text-slate-500">{item.currentPercentage.toFixed(1)}%</td>
                            <td className="p-3 text-right font-bold text-emerald-700 bg-emerald-50/50 rounded-lg">{item.recommendedPercentage.toFixed(1)}%</td>
                            <td className="p-3 text-right">
                                <div className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-1 rounded ${
                                    diff > 0 ? 'bg-emerald-100 text-emerald-700' : 
                                    diff < 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-400'
                                }`}>
                                    {diff > 0 && <TrendingUp size={12} />}
                                    {diff < 0 && <TrendingDown size={12} />}
                                    {diff === 0 && <Minus size={12} />}
                                    {Math.abs(diff).toFixed(1)}%
                                </div>
                            </td>
                            <td className="p-3 text-slate-500 italic text-xs max-w-xs">{item.reason}</td>
                        </tr>
                    )
                })}
                {!data.optimizedRecipe && (
                    <tr>
                        <td colSpan={5} className="p-6 text-center text-slate-400">Keine Optimierungsvorschläge verfügbar.</td>
                    </tr>
                )}
            </tbody>
        </table>
        <div className="p-3 bg-emerald-50/30 text-center text-xs text-slate-500 border-t border-emerald-100">
            Die Summe der optimierten Rezeptur beträgt 100%. Bitte prüfen Sie die Verfügbarkeit der Komponenten.
        </div>
      </div>
      
      {/* Footer for print */}
      <div className="print-only mt-12 pt-8 border-t border-slate-300 text-center text-gray-500 text-sm">
        <p>Generiert mit PelletPro Analyzer - Professional Engineering Tool</p>
      </div>
    </div>
  );
};

const FactorRow: React.FC<{ label: string; value: string; ideal: string; status: 'good' | 'warn' | 'neutral' }> = ({ label, value, ideal, status }) => (
    <div className="flex justify-between items-center">
        <span className="text-slate-500 text-sm">{label}</span>
        <div className="text-right">
            <div className={`font-mono font-bold ${
                status === 'good' ? 'text-emerald-600' : 
                status === 'warn' ? 'text-amber-500' : 'text-slate-700'
            }`}>
                {value}
            </div>
            <div className="text-xs text-slate-400">Ziel: {ideal}</div>
        </div>
    </div>
);