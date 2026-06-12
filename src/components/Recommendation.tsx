import { CheckCircle, AlertTriangle, Clock, Lightbulb, Rocket, Scale } from 'lucide-react';
import type { ABTestResult, ABTestInput } from '../types';
import { getConfidenceLevel } from '../utils/stats';
import { formatPercentage } from '../utils/calculator';

interface RecommendationProps {
  result: ABTestResult;
  input: ABTestInput;
}

export function Recommendation({ result, input }: RecommendationProps) {
  const { isSignificant, level } = getConfidenceLevel(result.pValue);
  const isVariantBetter = result.variantRate > result.controlRate;
  const hasEnoughSamples = input.controlSamples + input.variantSamples >= 1000;

  const getRecommendation = () => {
    if (!isSignificant) {
      if (!hasEnoughSamples) {
        return {
          icon: Clock,
          title: '样本量不足，建议继续测试',
          color: 'text-amber-600',
          bgColor: 'bg-amber-50',
          borderColor: 'border-amber-200',
          recommendations: [
            '当前总样本量不足 1000，统计检验功效较低',
            '建议延长测试时间，收集更多数据后再判断',
            '可以使用样本量计算器预估所需样本量',
          ],
        };
      }

      return {
        icon: Scale,
        title: '差异不显著，两组表现相当',
        color: 'text-slate-600',
        bgColor: 'bg-slate-50',
        borderColor: 'border-slate-200',
        recommendations: [
          '两个版本的转化率没有统计学上的显著差异',
          '可以考虑结束测试，选择任一版本或继续优化',
          '如果提升幅度很重要，可以考虑增加样本量继续测试',
        ],
      };
    }

    if (isVariantBetter) {
      return {
        icon: Rocket,
        title: '🎉 实验组 B 表现更优！',
        color: 'text-emerald-600',
        bgColor: 'bg-emerald-50',
        borderColor: 'border-emerald-200',
        recommendations: [
          `实验组 B 的转化率比对照组 A 高 ${formatPercentage(Math.abs(result.absoluteLift))}（相对提升 ${(result.relativeLift * 100).toFixed(1)}%）`,
          '该差异具有统计显著性，可以放心推广 B 版本',
          `置信度达到 ${level === 'high' ? '99%' : '95%'}，决策风险较低`,
        ],
      };
    }

    return {
      icon: AlertTriangle,
      title: '⚠️ 对照组 A 表现更优',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200',
      recommendations: [
        `对照组 A 的转化率比实验组 B 高 ${formatPercentage(Math.abs(result.absoluteLift))}`,
        '该差异具有统计显著性，建议保留 A 版本',
        '可以分析 B 版本表现不佳的原因，进行迭代优化',
      ],
    };
  };

  const recommendation = getRecommendation();
  const Icon = recommendation.icon;

  return (
    <div className="space-y-6 animate-fade-in">
      <div
        className={`rounded-2xl p-6 border-2 ${recommendation.bgColor} ${recommendation.borderColor} transition-all duration-500`}
      >
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-xl bg-white shadow-sm`}>
            <Icon className={`w-8 h-8 ${recommendation.color}`} />
          </div>
          <div className="flex-1">
            <h3 className={`text-xl font-bold font-display ${recommendation.color} mb-2`}>
              {recommendation.title}
            </h3>
            <ul className="space-y-2">
              {recommendation.recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-2 text-slate-700">
                  <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-slate-400" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="rounded-2xl p-6 bg-white border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
          <Lightbulb className="w-5 h-5 text-amber-500" />
          测试建议
        </h3>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div className="p-4 rounded-xl bg-blue-50">
            <div className="font-semibold text-blue-800 mb-1">测试时长</div>
            <div className="text-blue-600">
              建议至少运行 1-2 周，覆盖完整的用户行为周期
            </div>
          </div>
          <div className="p-4 rounded-xl bg-purple-50">
            <div className="font-semibold text-purple-800 mb-1">样本量要求</div>
            <div className="text-purple-600">
              每组建议至少 500 个样本，总样本量 1000+
            </div>
          </div>
          <div className="p-4 rounded-xl bg-rose-50">
            <div className="font-semibold text-rose-800 mb-1">分流原则</div>
            <div className="text-rose-600">
              确保两组用户随机分配，避免系统性偏差
            </div>
          </div>
          <div className="p-4 rounded-xl bg-teal-50">
            <div className="font-semibold text-teal-800 mb-1">提前终止</div>
            <div className="text-teal-600">
              不要过早终止测试，避免统计显著性误判
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl p-5 bg-gradient-to-br from-slate-900 to-slate-800 text-white">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">
          统计方法说明
        </h3>
        <div className="text-sm text-slate-400 space-y-2">
          <p>
            <span className="text-slate-200 font-medium">Z检验：</span>
            双样本比例检验，用于比较两组转化率是否存在显著差异
          </p>
          <p>
            <span className="text-slate-200 font-medium">置信区间：</span>
            95% 置信度下的转化率真实值可能区间
          </p>
          <p>
            <span className="text-slate-200 font-medium">P值：</span>
            P &lt; 0.05 表示差异显著，P &lt; 0.01 表示高度显著
          </p>
        </div>
      </div>
    </div>
  );
}
