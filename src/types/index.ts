export interface ABTestInput {
  controlSamples: number;
  controlConversions: number;
  variantSamples: number;
  variantConversions: number;
}

export interface ABTestResult {
  controlRate: number;
  variantRate: number;
  absoluteLift: number;
  relativeLift: number;
  zScore: number;
  pValue: number;
  isSignificant: boolean;
  confidenceLevel: string;
  controlCI: [number, number];
  variantCI: [number, number];
}

export type SignificanceLevel = 'high' | 'medium' | 'low';
