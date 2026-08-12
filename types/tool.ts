export interface DensityParams {
  sourceMaterial: string;
  targetMaterial: string;
  sourceDensity: number;
  targetDensity: number;
  defaultWeightGrams: number;
  defaultPricePerKg: number;
}

export interface ScalerParams {
  sourceUnit: string;
  targetUnit: string;
  scaleFactorMultiplier: number;
  defaultDimension: number;
}

export type ToolParams = DensityParams | ScalerParams;

export interface FAQ {
  question: string;
  answer: string;
}

export interface Tool {
  slug: string;
  category: string;
  title: string;
  metaDescription: string;
  h1: string;
  type: 'density-converter' | 'unit-scaler';
  params: ToolParams;
  faqs: FAQ[];
}
