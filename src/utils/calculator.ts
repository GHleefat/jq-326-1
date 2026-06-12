import type { ABTestInput, ABTestResult } from '../types';
import { calculateZTest, calculateConfidenceInterval, getConfidenceLevel } from './stats';

export function calculateABTest(input: ABTestInput): ABTestResult | null {
  const { controlSamples, controlConversions, variantSamples, variantConversions } = input;

  if (
    controlSamples <= 0 ||
    variantSamples <= 0 ||
    controlConversions < 0 ||
    variantConversions < 0 ||
    controlConversions > controlSamples ||
    variantConversions > variantSamples
  ) {
    return null;
  }

  const controlRate = controlConversions / controlSamples;
  const variantRate = variantConversions / variantSamples;

  const absoluteLift = variantRate - controlRate;
  const relativeLift = controlRate > 0 ? (variantRate - controlRate) / controlRate : 0;

  const { zScore, pValue } = calculateZTest(
    controlRate,
    controlSamples,
    variantRate,
    variantSamples
  );

  const { isSignificant, confidenceLevel } = getConfidenceLevel(pValue);

  const controlCI = calculateConfidenceInterval(controlRate, controlSamples);
  const variantCI = calculateConfidenceInterval(variantRate, variantSamples);

  return {
    controlRate,
    variantRate,
    absoluteLift,
    relativeLift,
    zScore,
    pValue,
    isSignificant,
    confidenceLevel,
    controlCI,
    variantCI,
  };
}

export function formatPercentage(value: number, decimals: number = 2): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

export function formatNumber(value: number, decimals: number = 4): string {
  return value.toFixed(decimals);
}

export function getSignificanceColor(level: 'high' | 'medium' | 'low'): string {
  switch (level) {
    case 'high':
      return 'text-emerald-600';
    case 'medium':
      return 'text-blue-600';
    case 'low':
      return 'text-orange-500';
  }
}

export function getSignificanceBgColor(level: 'high' | 'medium' | 'low'): string {
  switch (level) {
    case 'high':
      return 'bg-emerald-50 border-emerald-200';
    case 'medium':
      return 'bg-blue-50 border-blue-200';
    case 'low':
      return 'bg-orange-50 border-orange-200';
  }
}
