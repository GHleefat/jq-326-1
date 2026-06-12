import { Users, MousePointerClick } from 'lucide-react';
import type { ABTestInput } from '../types';

interface InputFormProps {
  input: ABTestInput;
  onChange: (input: ABTestInput) => void;
  errors: Partial<Record<keyof ABTestInput, string>>;
}

export function InputForm({ input, onChange, errors }: InputFormProps) {
  const handleChange = (field: keyof ABTestInput, value: string) => {
    const numValue = value === '' ? 0 : parseInt(value, 10) || 0;
    onChange({ ...input, [field]: numValue });
  };

  const inputFields = [
    {
      group: '对照组 (A)',
      groupColor: 'bg-slate-100 text-slate-700',
      fields: [
        {
          key: 'controlSamples' as const,
          label: '展示量',
          icon: Users,
          placeholder: '例如: 10000',
          suffix: '次',
        },
        {
          key: 'controlConversions' as const,
          label: '点击量',
          icon: MousePointerClick,
          placeholder: '例如: 350',
          suffix: '次',
        },
      ],
    },
    {
      group: '实验组 (B)',
      groupColor: 'bg-blue-100 text-blue-700',
      fields: [
        {
          key: 'variantSamples' as const,
          label: '展示量',
          icon: Users,
          placeholder: '例如: 10000',
          suffix: '次',
        },
        {
          key: 'variantConversions' as const,
          label: '点击量',
          icon: MousePointerClick,
          placeholder: '例如: 420',
          suffix: '次',
        },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {inputFields.map((group) => (
        <div
          key={group.group}
          className="rounded-2xl border border-slate-200 overflow-hidden transition-all duration-300 hover:shadow-md"
        >
          <div className={`px-5 py-3 ${group.groupColor} font-semibold text-sm`}>
            {group.group}
          </div>
          <div className="p-5 space-y-4 bg-white">
            {group.fields.map((field) => {
              const Icon = field.icon;
              return (
                <div key={field.key}>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    {field.label}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Icon className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      type="number"
                      min="0"
                      value={input[field.key] || ''}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                      placeholder={field.placeholder}
                      className={`w-full pl-12 pr-12 py-3 rounded-xl border-2 transition-all duration-200
                        ${errors[field.key]
                          ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-2 focus:ring-red-200'
                          : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                        }
                        text-slate-800 placeholder-slate-400 focus:outline-none font-mono text-lg`}
                    />
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                      <span className="text-slate-400 text-sm">{field.suffix}</span>
                    </div>
                  </div>
                  {errors[field.key] && (
                    <p className="mt-1 text-sm text-red-500">{errors[field.key]}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
