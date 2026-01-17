
import { Ingredient, Matrix, AnalysisData } from './types';

export const INGREDIENTS: Ingredient[] = [
  { id: 'wheat', name: 'Weizen', category: 'Getreide', formType: 'Pulver', particleSize: 0.5, particleUnit: 'mm', protein: 11.5, fiber: 2.5, fat: 1.5, ash: 1.6, d50: 0.5 },
  { id: 'corn', name: 'Mais', category: 'Getreide', formType: 'Pulver', particleSize: 0.6, particleUnit: 'mm', protein: 8.5, fiber: 2.2, fat: 3.8, ash: 1.3, d50: 0.6 },
  { id: 'barley', name: 'Gerste', category: 'Getreide', formType: 'Pulver', particleSize: 0.5, particleUnit: 'mm', protein: 10.5, fiber: 4.5, fat: 2.1, ash: 2.2, d50: 0.5 },
  { id: 'soy_meal', name: 'Sojaschrot (44%)', category: 'Protein', formType: 'Pulver', particleSize: 0.4, particleUnit: 'mm', protein: 44.0, fiber: 6.0, fat: 1.5, ash: 6.0, d50: 0.4 },
  { id: 'rapeseed_meal', name: 'Rapsextraktionsschrot', category: 'Protein', formType: 'Pulver', particleSize: 0.5, particleUnit: 'mm', protein: 34.0, fiber: 11.5, fat: 2.5, ash: 7.0, d50: 0.5 },
  { id: 'wheat_bran', name: 'Weizenkleie', category: 'Faser', formType: 'Pulver', particleSize: 0.8, particleUnit: 'mm', protein: 14.5, fiber: 10.0, fat: 3.5, ash: 5.0, d50: 0.8 },
  { id: 'lucerne', name: 'Luzerneheu', category: 'Faser', formType: 'Geschnitten', particleSize: 25, particleUnit: 'mm', protein: 15.0, fiber: 28.0, fat: 2.5, ash: 9.0, d50: 2.5 }, // d50 is effective density size
  { id: 'sugar_beet_pulp', name: 'Trockenschnitzel', category: 'Faser', formType: 'Granulat', particleSize: 6, particleUnit: 'mm', protein: 9.0, fiber: 16.5, fat: 1.0, ash: 7.0, d50: 6.0 },
  { id: 'soy_oil', name: 'Sojaöl', category: 'Flüssigkeit', formType: 'Flüssig', particleSize: 0, particleUnit: 'mm', protein: 0, fiber: 0, fat: 99.9, ash: 0, d50: 0 },
  { id: 'rapeseed_lecithin', name: 'Raps Lecithin', category: 'Sonstiges', formType: 'Flüssig', particleSize: 0, particleUnit: 'mm', protein: 0, fiber: 0, fat: 60.0, ash: 8.0, d50: 0 },
  { id: 'molasses', name: 'Melasse', category: 'Flüssigkeit', formType: 'Flüssig', particleSize: 0, particleUnit: 'mm', protein: 4.0, fiber: 0, fat: 0, ash: 9.5, d50: 0 },
  { id: 'limestone', name: 'Futterkalk', category: 'Mineral', formType: 'Pulver', particleSize: 0.2, particleUnit: 'mm', protein: 0, fiber: 0, fat: 0, ash: 98.0, d50: 0.2 },
];

export const MATRICES: Matrix[] = [
  { id: 'm_std_3', name: 'Standard 3.0mm', diameter: 3.0, channelLength: 18, compressionRatio: '1:6', description: 'Allrounder für Geflügel und Schwein.', rollerType: 'Cylindrical' },
  { id: 'm_std_4', name: 'Standard 4.0mm', diameter: 4.0, channelLength: 28, compressionRatio: '1:7', description: 'Gängig für Schweinemast.', rollerType: 'Cylindrical' },
  { id: 'm_high_comp', name: 'High-Comp 3.0mm', diameter: 3.0, channelLength: 30, compressionRatio: '1:10', description: 'Hohe Verdichtung für schwer pressbare Mischungen.', rollerType: 'Cylindrical' },
  { id: 'm_ruminant', name: 'Wiederkäuer 6.0mm', diameter: 6.0, channelLength: 48, compressionRatio: '1:8', description: 'Grobstruktur für Rinder, konische Walzen.', rollerType: 'Conical' },
];

export const MOCK_ANALYSIS_RESULT: AnalysisData = {
  score: 78,
  pelletQuality: 'Gut',
  radarData: [
    { subject: 'Bindung', A: 80, fullMark: 100 },
    { subject: 'Fettgehalt', A: 65, fullMark: 100 },
    { subject: 'Faser', A: 40, fullMark: 100 },
    { subject: 'Feuchte', A: 90, fullMark: 100 },
    { subject: 'Struktur', A: 70, fullMark: 100 },
  ],
  factors: {
    moisture: 12.5,
    fat: 3.2,
    fiber: 4.5,
    binding: 7.8
  },
  recommendations: [
    { type: 'success', message: 'Gute Stärkeverkleisterung erwartet.' },
    { type: 'warning', message: 'Fettgehalt leicht erhöht, könnte Pelletstabilität beeinflussen.', fix: 'Zugabe von 1.5% Raps Lecithin zur Stabilisierung.' },
    { type: 'info', message: 'Matrizenkonfiguration passend für gewählte Struktur.' }
  ],
  optimizedRecipe: [
    { ingredientName: 'Weizen', currentPercentage: 50, recommendedPercentage: 52, reason: 'Erhöhung der Bindung' },
    { ingredientName: 'Sojaöl', currentPercentage: 4, recommendedPercentage: 2, reason: 'Reduktion zur Vermeidung von Schlupf' },
    { ingredientName: 'Sojaschrot', currentPercentage: 46, recommendedPercentage: 46, reason: 'Unverändert' }
  ],
  summary: 'Die Mischung zeigt solide Presseigenschaften. Mit der gewählten Matrize (1:7) ist ein stabiles Pellet zu erwarten.'
};
