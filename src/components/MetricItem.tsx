import type { ReactNode } from 'react';

interface MetricItemProps {
  label: string;
  value: string;
  subValue?: string | ReactNode;
  highlight?: boolean;
  colorClass?: string;
}

export function MetricItem({ label, value, subValue, highlight, colorClass }: MetricItemProps) {
  return (
    <div
      className={`rounded-xl p-4 transition-all duration-300 ${
        highlight ? 'bg-gradient-to-br from-slate-50 to-slate-100 ring-1 ring-slate-200' : ''
      }`}
    >
      <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">
        {label}
      </div>
      <div
        className={`text-2xl font-bold font-display ${
          colorClass || 'text-slate-800'
        } transition-all duration-300`}
      >
        {value}
      </div>
      {subValue && (
        <div className="text-sm text-slate-500 mt-1 font-mono">{subValue}</div>
      )}
    </div>
  );
}
