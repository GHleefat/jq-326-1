import { useState, useEffect, useMemo } from "react";
import { Calculator, BarChart3, Sparkles } from "lucide-react";
import type { ABTestInput, ABTestResult } from "../types";
import { calculateABTest } from "../utils/calculator";
import { InputForm } from "../components/InputForm";
import ResultCard from "../components/ResultCard";
import { ConversionChart } from "../components/ConversionChart";
import { Recommendation } from "../components/Recommendation";

const DEFAULT_INPUT: ABTestInput = {
  controlSamples: 10000,
  controlConversions: 350,
  variantSamples: 10000,
  variantConversions: 420,
};

export default function Home() {
  const [input, setInput] = useState<ABTestInput>(DEFAULT_INPUT);
  const [result, setResult] = useState<ABTestResult | null>(null);
  const [errors, setErrors] = useState<
    Partial<Record<keyof ABTestInput, string>>
  >({});

  const validateInput = (
    data: ABTestInput,
  ): Partial<Record<keyof ABTestInput, string>> => {
    const newErrors: Partial<Record<keyof ABTestInput, string>> = {};

    if (data.controlSamples <= 0) {
      newErrors.controlSamples = "样本量必须大于 0";
    }
    if (data.variantSamples <= 0) {
      newErrors.variantSamples = "样本量必须大于 0";
    }
    if (data.controlConversions < 0) {
      newErrors.controlConversions = "转化数不能为负数";
    }
    if (data.variantConversions < 0) {
      newErrors.variantConversions = "转化数不能为负数";
    }
    if (data.controlConversions > data.controlSamples) {
      newErrors.controlConversions = "转化数不能大于样本量";
    }
    if (data.variantConversions > data.variantSamples) {
      newErrors.variantConversions = "转化数不能大于样本量";
    }

    return newErrors;
  };

  const handleInputChange = (newInput: ABTestInput) => {
    setInput(newInput);
    const newErrors = validateInput(newInput);
    setErrors(newErrors);
  };

  useEffect(() => {
    const newErrors = validateInput(input);
    if (Object.keys(newErrors).length === 0) {
      const calcResult = calculateABTest(input);
      setResult(calcResult);
    } else {
      setResult(null);
    }
  }, [input]);

  const hasErrors = useMemo(() => Object.keys(errors).length > 0, [errors]);

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-grain pointer-events-none" />

      <div className="relative z-10">
        <header className="pt-12 pb-8 px-4">
          <div className="max-w-7xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-4 animate-fade-in">
              <Sparkles className="w-4 h-4" />
              数据驱动决策
            </div>
            <h1
              className="text-4xl md:text-5xl lg:text-6xl font-bold font-display text-slate-800 mb-4 text-balance animate-fade-in"
              style={{ animationDelay: "0.1s" }}
            >
              A/B 测试
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                {" "}
                转化率计算器
              </span>
            </h1>
            <p
              className="text-lg text-slate-600 max-w-2xl mx-auto text-balance animate-fade-in"
              style={{ animationDelay: "0.2s" }}
            >
              输入对照组和实验组的展示量与点击量，自动计算转化率、提升幅度和统计显著性，
              用数据告诉你哪个文案更好
            </p>
          </div>
        </header>

        <main className="px-4 pb-16">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-8">
              <div
                className="space-y-8 animate-slide-up"
                style={{ animationDelay: "0.3s" }}
              >
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-200/50 border border-slate-100">
                  <h2 className="text-xl font-bold text-slate-800 flex items-center gap-3 mb-6">
                    <div className="p-2 bg-blue-100 rounded-xl">
                      <Calculator className="w-5 h-5 text-blue-600" />
                    </div>
                    输入测试数据
                  </h2>
                  <InputForm
                    input={input}
                    onChange={handleInputChange}
                    errors={errors}
                  />
                </div>

                {result && !hasErrors && (
                  <div className="animate-fade-in">
                    <ResultCard result={result} input={input} />
                  </div>
                )}

                {hasErrors && (
                  <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-5 text-amber-700">
                    <p className="font-medium">请检查输入数据：</p>
                    <ul className="mt-2 space-y-1 text-sm">
                      {Object.entries(errors).map(([field, message]) => (
                        <li key={field}>• {message}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div
                className="space-y-8 animate-slide-up"
                style={{ animationDelay: "0.5s" }}
              >
                {result && !hasErrors ? (
                  <>
                    <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-200/50 border border-slate-100">
                      <h2 className="text-xl font-bold text-slate-800 flex items-center gap-3 mb-6">
                        <div className="p-2 bg-emerald-100 rounded-xl">
                          <BarChart3 className="w-5 h-5 text-emerald-600" />
                        </div>
                        可视化对比
                      </h2>
                      <ConversionChart result={result} />
                    </div>

                    <Recommendation result={result} input={input} />
                  </>
                ) : (
                  <div className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border border-slate-100">
                    <div className="text-center py-16">
                      <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
                        <BarChart3 className="w-10 h-10 text-blue-500" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-800 mb-2">
                        输入数据后查看分析结果
                      </h3>
                      <p className="text-slate-500 max-w-sm mx-auto">
                        填写左侧的对照组和实验组数据，系统将自动计算并展示转化率对比、统计显著性和测试建议
                      </p>
                      <div className="mt-6 grid grid-cols-3 gap-4 max-w-md mx-auto">
                        <div className="p-3 bg-slate-50 rounded-xl">
                          <div className="text-2xl font-bold font-display text-slate-800">
                            3.5%
                          </div>
                          <div className="text-xs text-slate-500">转化率</div>
                        </div>
                        <div className="p-3 bg-blue-50 rounded-xl">
                          <div className="text-2xl font-bold font-display text-blue-600">
                            +20%
                          </div>
                          <div className="text-xs text-slate-500">相对提升</div>
                        </div>
                        <div className="p-3 bg-emerald-50 rounded-xl">
                          <div className="text-2xl font-bold font-display text-emerald-600">
                            95%
                          </div>
                          <div className="text-xs text-slate-500">置信度</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>

        <footer className="py-8 px-4 border-t border-slate-200/50">
          <div className="max-w-7xl mx-auto text-center text-sm text-slate-500">
            <p>基于双样本 Z 检验的统计分析 · 95% 置信区间 · 数据驱动决策</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
