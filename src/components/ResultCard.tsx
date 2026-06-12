import { TrendingUp, TrendingDown, Minus, Target, Sigma, Hash } from 'lucide-react';
import type { ABTestResult, ABTestInput } from '../types';
import {
  formatPercentage,
  formatNumber,
  getSignificanceColor,
  getSignificanceBgColor,
} from '../utils/calculator';
import { getConfidenceLevel } from '../utils/stats';
import { MetricItem } from './MetricItem';

interface ResultCardProps {
  result: ABTestResult;
  input: ABTestInput;
}

export default function ResultCard({ result, input }: ResultCardProps) {
  const { level } = getConfidenceLevel(result.pValue);
  const liftDirection = result.relativeLift > 0 ? 'up' : result.relativeLift < 0 ? 'down' : 'flat';

  const LiftIcon = liftDirection === 'up' ? TrendingUp : liftDirection === 'down' ? TrendingDown : Minus;
  const liftColor = liftDirection === 'up' ? 'text-emerald-600' : liftDirection === 'down' ? 'text-red-500' : 'text-slate-500';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className={`rounded-2xl p-5 border-2 ${getSignificanceBgColor(level)} transition-all duration-500`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Target className="w-5 h-5" />
            统计显著性
          </h3>
          <span
            className={`px-4 py-1.5 rounded-full text-sm font-bold ${getSignificanceColor(level)} bg-white shadow-sm`}
          >
            {result.confidenceLevel}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <MetricItem
            label="Z 值"
            value={formatNumber(result.zScore, 3)}
            subValue="检验统计量"
          />
          <MetricItem
            label="P 值"
            value={formatNumber(result.pValue, 4)}
            subValue={result.pValue < 0.0001 ? '< 0.0001' : `P = ${formatNumber(result.pValue, 4)}`}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-2xl p-5 bg-slate-50 border border-slate-200">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-3 h-3 rounded-full bg-slate-500"></div>
            <span className="text-sm font-semibold text-slate-600">对照组 (A)</span>
          </div>
          <div className="text-3xl font-bold font-display text-slate-800">
            {formatPercentage(result.controlRate)}
          </div>
          <div className="text-sm text-slate-500 mt-1">
            {input.controlConversions.toLocaleString()} / {input.controlSamples.toLocaleString()}
          </div>
          <div className="text-xs text-slate-400 mt-2 font-mono">
            95% CI: [{formatPercentage(result.controlCI[0], 2)} ~ {formatPercentage(result.controlCI[1], 2)}]
          </div>
        </div>
        <div className="rounded-2xl p-5 bg-blue-50 border border-blue-200">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span className="text-sm font-semibold text-blue-700">实验组 (B)</span>
          </div>
          <div className="text-3xl font-bold font-display text-blue-700">
            {formatPercentage(result.variantRate)}
          </div>
          <div className="text-sm text-blue-600 mt-1">
            {input.variantConversions.toLocaleString()} / {input.variantSamples.toLocaleString()}
          </div>
          <div className="text-xs text-blue-400 mt-2 font-mono">
            95% CI: [{formatPercentage(result.variantCI[0], 2)} ~ {formatPercentage(result.variantCI[1], 2)}]
          </div>
        </div>
      </div>

      <div className="rounded-2xl p-5 bg-white border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
          <Sigma className="w-5 h-5 text-blue-600" />
          提升幅度
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <MetricItem
            label="绝对提升"
            value={formatPercentage(Math.abs(result.absoluteLift))}
            subValue={result.absoluteLift >= 0 ? 'B 组更高' : 'A 组更高'}
            colorClass={liftColor}
            highlight
          />
          <MetricItem
            label="相对提升"
            value={`${result.relativeLift >= 0 ? '+' : ''}${(result.relativeLift * 100).toFixed(2)}%`}
            subValue={
              <span className="flex items-center gap-1">
                <LiftIcon className={`w-4 h-4 ${liftColor}`} />
                {liftDirection === 'up' ? '正向提升' : liftDirection === 'down' ? '负向下降' : '无变化'}
              </span>
            }
            colorClass={liftColor}
            highlight
          />
        </div>
      </div>

      <div className="rounded-2xl p-5 bg-gradient-to-br from-slate-900 to-slate-800 text-white">
        <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
          <Hash className="w-5 h-5 text-blue-400" />
          样本统计
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">总样本量</div>
            <div className="text-2xl font-bold font-mono">
              {(input.controlSamples + input.variantSamples).toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">总转化数</div>
            <div className="text-2xl font-bold font-mono">
              {(input.controlConversions + input.variantConversions).toLocaleString()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
