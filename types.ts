export interface Ingredient {
  id: string;
  name: string;
  category: 'Getreide' | 'Protein' | 'Faser' | 'Mineral' | 'Flüssigkeit' | 'Sonstiges';
  form: 'Mehl/Pulver' | 'Granulat' | 'Fasrig/Geschnitten' | 'Flüssig' | 'Grob';
  protein: number; // Rohprotein %
  fiber: number;   // Rohfaser %
  fat: number;     // Rohfett %
  ash: number;     // Rohasche %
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
  optimizedRecipe: {
    ingredientName: string;
    currentPercentage: number;
    recommendedPercentage: number;
    reason: string;
  }[];
  summary: string;
}

export enum AppStep {
  INGREDIENTS = 0,
  MATRIX = 1,
  ANALYSIS = 2
}

export type AppView = 'dashboard' | 'ingredients' | 'matrices' | 'history';