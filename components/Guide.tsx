
import React, { useState } from 'react';
import { BookOpen, FlaskConical, Settings, BrainCircuit, ShieldCheck, HelpCircle, ArrowRight, MousePointerClick, Activity, PlayCircle, CheckCircle2, AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Guide: React.FC = () => {
  const [mode, setMode] = useState<'manual' | 'tour'>('manual');

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      
      {/* Header & Mode Switch */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center border border-indigo-200">
                <BookOpen size={24} />
            </div>
            <div>
                <h2 className="text-2xl font-bold text-slate-900">Hilfe & Anleitung</h2>
                <p className="text-slate-500 text-sm">Verstehen Sie den Workflow der Pressfähigkeitsanalyse.</p>
            </div>
          </div>

          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
              <button 
                onClick={() => setMode('manual')}
                className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${mode === 'manual' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                  Handbuch
              </button>
              <button 
                onClick={() => setMode('tour')}
                className={`px-4 py-2 rounded-md text-sm font-bold transition-all flex items-center gap-2 ${mode === 'tour' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                  <PlayCircle size={14} /> Interaktive Tour
              </button>
          </div>
      </div>

      <AnimatePresence mode="wait">
        {mode === 'manual' ? (
            <ManualContent key="manual" />
        ) : (
            <InteractiveTour key="tour" onFinish={() => setMode('manual')} />
        )}
      </AnimatePresence>

    </div>
  );
};

// --- Sub-Components ---

const ManualContent: React.FC = () => (
    <motion.div 
        initial={{ opacity: 0, y: 10 }} 
        animate={{ opacity: 1, y: 0 }} 
        exit={{ opacity: 0, y: -10 }}
        className="space-y-12"
    >
      {/* Step by Step Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Step 1 */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group hover:border-emerald-300 transition-colors">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <FlaskConical size={120} />
            </div>
            <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center font-bold mb-4 border border-emerald-200">1</div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Rezeptur erstellen</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
                Wählen Sie aus dem Katalog (rechte Seite) Rohstoffe aus. Nutzen Sie die Schieberegler oder Eingabefelder, um die Anteile festzulegen.
                <br/><br/>
                <span className="font-bold text-emerald-600">Ziel:</span> Die Summe muss exakt 100% ergeben.
            </p>
        </div>

        {/* Step 2 */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group hover:border-emerald-300 transition-colors">
             <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Settings size={120} />
            </div>
            <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center font-bold mb-4 border border-emerald-200">2</div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Matrize wählen</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
                Wählen Sie das physikalische Werkzeug für die Simulation. Das Verhältnis von Bohrung (Ø) zu Kanallänge (L) bestimmt die Kompressionsrate (CR).
                <br/><br/>
                <span className="font-bold text-slate-700">Tipp:</span> Sie können unter "Matrizen" eigene Werkzeuge definieren.
            </p>
        </div>

        {/* Step 3 */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group hover:border-indigo-300 transition-colors">
             <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <BrainCircuit size={120} />
            </div>
            <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center font-bold mb-4 border border-indigo-200">3</div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">KI Analyse</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
                Starten Sie die Simulation. Google Gemini analysiert die chemischen und physikalischen Wechselwirkungen.
                <br/><br/>
                <span className="font-bold text-indigo-600">Ergebnis:</span> Sie erhalten einen PFI-Score (0-100), Warnhinweise und konkrete Verbesserungsvorschläge.
            </p>
        </div>
      </div>

      {/* FAQ / Details Section */}
      <div className="space-y-6">
          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <HelpCircle className="text-slate-400" />
            Häufige Fragen & Funktionen
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-50 p-5 rounded-lg border border-slate-100">
                  <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
                    <ShieldCheck size={18} className="text-emerald-500" />
                    Sind meine Daten sicher?
                  </h4>
                  <p className="text-sm text-slate-600">
                    Ja. Alle von Ihnen angelegten Rohstoffe und Matrizen werden <strong>lokal auf Ihrem Gerät</strong> gespeichert. 
                    An die KI werden nur anonymisierte technische Parameter gesendet (z.B. "Fettgehalt: 3.5%"), keine Kundennamen oder Rezepturnamen.
                  </p>
              </div>

              <div className="bg-slate-50 p-5 rounded-lg border border-slate-100">
                  <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
                    <MousePointerClick size={18} className="text-blue-500" />
                    Verwaltung von Stammdaten
                  </h4>
                  <p className="text-sm text-slate-600">
                    Über das Menü links können Sie unter <strong>Rohstoffe</strong> und <strong>Matrizen</strong> eigene Einträge anlegen, bearbeiten oder löschen. 
                    Diese stehen Ihnen dann sofort in der Simulation zur Verfügung.
                  </p>
              </div>

               <div className="bg-slate-50 p-5 rounded-lg border border-slate-100">
                  <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
                    <Activity size={18} className="text-amber-500" />
                    Was ist der PFI?
                  </h4>
                  <p className="text-sm text-slate-600">
                    Der <strong>P</strong>ellet <strong>F</strong>easibility <strong>I</strong>ndex ist ein errechneter Wert von 0 bis 100.
                    <br/>
                    <span className="text-emerald-600 font-bold">> 80:</span> Sehr gut pressbar.<br/>
                    <span className="text-amber-600 font-bold">60-80:</span> Gut, aber Parameter beachten.<br/>
                    <span className="text-red-600 font-bold">&lt; 60:</span> Kritisch, Gefahr von Stopfern oder Bruch.
                  </p>
              </div>
          </div>
      </div>
    </motion.div>
);

const InteractiveTour: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
    const [step, setStep] = useState(0);
    const [mockMixture, setMockMixture] = useState(0); // 0 to 100
    const [mockMatrixSelected, setMockMatrixSelected] = useState(false);

    const nextStep = () => setStep(s => s + 1);

    const steps = [
        // Intro
        {
            title: "Willkommen zur Tour",
            content: (
                <div className="text-center space-y-4">
                    <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto animate-bounce">
                        <MousePointerClick size={40} className="text-emerald-600" />
                    </div>
                    <p className="text-slate-600">
                        In dieser kurzen Demo simulieren wir einen typischen Analyse-Durchlauf.
                        Lernen Sie die wichtigsten Funktionen kennen, ohne echte Daten zu verändern.
                    </p>
                    <button onClick={nextStep} className="bg-slate-900 text-white px-6 py-2 rounded-lg font-bold hover:bg-slate-800 mt-4">
                        Starten
                    </button>
                </div>
            )
        },
        // Step 1: Ingredients
        {
            title: "Schritt 1: Die Rezeptur",
            content: (
                <div className="space-y-4">
                    <p className="text-sm text-slate-600">
                        Klicken Sie auf die Rohstoffe, um sie der Mischung hinzuzufügen. Das Ziel sind 100%.
                    </p>
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                        <div className="flex justify-between text-xs font-bold uppercase text-slate-500 mb-2">
                            <span>Status</span>
                            <span>{mockMixture}% / 100%</span>
                        </div>
                        <div className="h-4 bg-slate-200 rounded-full overflow-hidden mb-4">
                            <motion.div 
                                className="h-full bg-emerald-500"
                                animate={{ width: `${mockMixture}%` }}
                            />
                        </div>
                        <div className="space-y-2">
                            <button 
                                disabled={mockMixture >= 50}
                                onClick={() => setMockMixture(prev => Math.min(100, prev + 50))}
                                className={`w-full flex justify-between p-2 rounded border ${mockMixture >= 50 ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 hover:border-emerald-500'}`}
                            >
                                <span>Weizen (50%)</span>
                                {mockMixture >= 50 && <CheckCircle2 size={16} />}
                            </button>
                            <button 
                                disabled={mockMixture < 50 || mockMixture >= 100}
                                onClick={() => setMockMixture(prev => Math.min(100, prev + 50))}
                                className={`w-full flex justify-between p-2 rounded border ${mockMixture >= 100 ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 hover:border-emerald-500'}`}
                            >
                                <span>Sojaschrot (50%)</span>
                                {mockMixture >= 100 && <CheckCircle2 size={16} />}
                            </button>
                        </div>
                    </div>
                    {mockMixture === 100 && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <button onClick={nextStep} className="w-full bg-emerald-600 text-white py-2 rounded-lg font-bold shadow-lg shadow-emerald-200 animate-pulse">
                                Weiter zur Matrize
                            </button>
                        </motion.div>
                    )}
                </div>
            )
        },
        // Step 2: Matrix
        {
            title: "Schritt 2: Das Werkzeug",
            content: (
                <div className="space-y-4">
                    <p className="text-sm text-slate-600">
                        Wählen Sie eine Matrize. Das Verhältnis (CR) entscheidet über die Härte.
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                        <button 
                            onClick={() => setMockMatrixSelected(true)}
                            className={`p-3 rounded-lg border-2 text-left transition-all ${mockMatrixSelected ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                        >
                            <div className="text-xs font-bold text-slate-500 uppercase">Standard</div>
                            <div className="font-bold text-slate-900">3.0 mm</div>
                            <div className="text-xs text-emerald-600 font-mono mt-1">CR 1:6</div>
                        </button>
                        <div className="p-3 rounded-lg border border-slate-100 bg-slate-50 opacity-50">
                            <div className="text-xs font-bold text-slate-400 uppercase">High-Comp</div>
                            <div className="font-bold text-slate-400">4.0 mm</div>
                            <div className="text-xs text-slate-400 font-mono mt-1">CR 1:10</div>
                        </div>
                    </div>
                    {mockMatrixSelected && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-blue-50 p-3 rounded text-xs text-blue-700 border border-blue-100">
                            <span className="font-bold">Info:</span> Eine CR von 1:6 ist ideal für Standardfutter.
                        </motion.div>
                    )}
                    {mockMatrixSelected && (
                        <button onClick={nextStep} className="w-full bg-slate-900 text-white py-2 rounded-lg font-bold">
                            Analyse starten
                        </button>
                    )}
                </div>
            )
        },
        // Step 3: Result
        {
            title: "Schritt 3: Das Ergebnis",
            content: (
                <div className="space-y-4 text-center">
                    <motion.div 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="w-32 h-32 rounded-full border-8 border-emerald-100 flex items-center justify-center mx-auto bg-white shadow-sm"
                    >
                        <div>
                            <div className="text-4xl font-bold text-emerald-600">92</div>
                            <div className="text-[10px] text-slate-400 uppercase font-bold">PFI Score</div>
                        </div>
                    </motion.div>
                    <div className="text-sm text-slate-600 bg-white p-3 rounded border border-slate-200 text-left">
                        <div className="flex items-center gap-2 mb-2">
                            <CheckCircle2 size={16} className="text-emerald-500" />
                            <span className="font-bold text-slate-800">Perfekte Pressbarkeit</span>
                        </div>
                        <p className="leading-snug">Die KI hat berechnet, dass Weizen genügend Kleber liefert, um mit der gewählten 1:6 Matrize stabile Pellets zu formen.</p>
                    </div>
                    <button onClick={onFinish} className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold shadow-xl">
                        Tour beenden & Loslegen
                    </button>
                </div>
            )
        }
    ];

    const current = steps[step];

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="max-w-md mx-auto"
        >
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
                {/* Header */}
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                        Interaktive Demo {step > 0 && `• ${step}/${steps.length - 1}`}
                    </span>
                    <button onClick={onFinish} className="text-slate-400 hover:text-slate-600">
                        <X size={18} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-8 min-h-[300px] flex flex-col justify-center">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={step}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <h3 className="text-xl font-bold text-slate-900 mb-6 text-center">{current.title}</h3>
                            {current.content}
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Progress Dots */}
                <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex justify-center gap-2">
                    {steps.map((_, i) => (
                        <div 
                            key={i} 
                            className={`w-2 h-2 rounded-full transition-colors ${i === step ? 'bg-emerald-500' : 'bg-slate-300'}`}
                        />
                    ))}
                </div>
            </div>
        </motion.div>
    );
};
