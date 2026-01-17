
export interface Ingredient {
  id: string;
  name: string;
  category: 'Getreide' | 'Protein' | 'Faser' | 'Mineral' | 'Flüssigkeit' | 'Sonstiges';
  // Updated structure definition
  formType: 'Pulver' | 'Granulat' | 'Geschnitten' | 'Ganz' | 'Manuell' | 'Flüssig';
  particleSize?: number; // The user input value
  particleUnit?: 'mm' | 'cm'; // The user input unit
  
  // Technical values
  protein: number; // Rohprotein %
  fiber: number;   // Rohfaser %
  fat: number;     // Rohfett %
  ash: number;     // Rohasche %
  d50?: number;    // Mittlerer Partikeldurchmesser in mm (Standardized for calculation)
  d90?: number;    // 90% Perzentil der Partikelgröße in mm
}

export interface MixtureItem {
  ingredientId: string;
  percentage: number;
}

export interface Matrix {
  id: string;
  name: string;
  diameter: number; // mm
  channelLength: number; // mm (Presskanallänge)
  compressionRatio: string; // e.g. "1:10"
  description: string;
  rollerType: 'Cylindrical' | 'Conical'; // Zylindrisch vs Konisch
}

export interface AnalysisData {
  score: number; // 0-100
  pelletQuality: 'Perfekt' | 'Gut' | 'Kritisch' | 'Nicht pressbar';
  radarData: {
    subject: string;
    A: number; // value 0-100
    fullMark: number;
  }[];
  factors: {
    moisture: number;
    fat: number;
    fiber: number;
    binding: number;
  };
  recommendations: {
    type: 'success' | 'warning' | 'error' | 'info';
    message: string;
    fix?: string;
  }[];
  betterMatrixId?: string | null;
  betterMatrixReason?: string;
  optimizedRecipe: {
    ingredientName: string;
    currentPercentage: number;
    recommendedPercentage: number;
    reason: string;
    isNew?: boolean;
  }[];
  summary: string;
}

export enum AppStep {
  INGREDIENTS = 0,
  MATRIX = 1,
  ANALYSIS = 2
}

export type AppView = 'dashboard' | 'ingredients' | 'matrices' | 'history' | 'guide';
