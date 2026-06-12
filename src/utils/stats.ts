export function normalCDF(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

export function calculateZTest(
  p1: number,
  n1: number,
  p2: number,
  n2: number
): { zScore: number; pValue: number } {
  const pooledP = (p1 * n1 + p2 * n2) / (n1 + n2);
  const se = Math.sqrt(pooledP * (1 - pooledP) * (1 / n1 + 1 / n2));
  const zScore = (p2 - p1) / se;
  const pValue = 2 * (1 - normalCDF(Math.abs(zScore)));
  return { zScore, pValue };
}

export function calculateConfidenceInterval(
  rate: number,
  samples: number,
  confidence: number = 1.96
): [number, number] {
  const se = Math.sqrt((rate * (1 - rate)) / samples);
  const margin = confidence * se;
  return [Math.max(0, rate - margin), Math.min(1, rate + margin)];
}

export function getConfidenceLevel(pValue: number): {
  isSignificant: boolean;
  confidenceLevel: string;
  level: 'high' | 'medium' | 'low';
} {
  if (pValue < 0.01) {
    return { isSignificant: true, confidenceLevel: '99% 高度显著', level: 'high' };
  }
  if (pValue < 0.05) {
    return { isSignificant: true, confidenceLevel: '95% 统计显著', level: 'medium' };
  }
  return { isSignificant: false, confidenceLevel: '不显著', level: 'low' };
}
