import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  type ChartOptions,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import type { ABTestResult } from '../types';
import { formatPercentage } from '../utils/calculator';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface ConversionChartProps {
  result: ABTestResult;
}

export function ConversionChart({ result }: ConversionChartProps) {
  const controlRatePct = result.controlRate * 100;
  const variantRatePct = result.variantRate * 100;
  const controlCI = [result.controlCI[0] * 100, result.controlCI[1] * 100];
  const variantCI = [result.variantCI[0] * 100, result.variantCI[1] * 100];

  const maxValue = Math.max(controlCI[1], variantCI[1]) * 1.15;

  const data = {
    labels: ['对照组 (A)', '实验组 (B)'],
    datasets: [
      {
        label: '转化率 (%)',
        data: [controlRatePct, variantRatePct],
        backgroundColor: [
          'rgba(100, 116, 139, 0.8)',
          'rgba(37, 99, 235, 0.8)',
        ],
        borderColor: [
          'rgb(71, 85, 105)',
          'rgb(29, 78, 216)',
        ],
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 1000,
      easing: 'easeOutQuart',
    },
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: '转化率对比',
        font: {
          family: '"Playfair Display", serif',
          size: 18,
          weight: 'bold',
        },
        color: '#1e293b',
        padding: {
          bottom: 20,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleFont: {
          family: 'Inter, sans-serif',
          size: 14,
        },
        bodyFont: {
          family: 'Inter, sans-serif',
          size: 13,
        },
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: function (context) {
            const index = context.dataIndex;
            const ci = index === 0 ? controlCI : variantCI;
            return [
              `转化率: ${context.parsed.y.toFixed(2)}%`,
              `95% CI: [${ci[0].toFixed(2)}% ~ ${ci[1].toFixed(2)}%]`,
            ];
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            family: 'Inter, sans-serif',
            size: 13,
            weight: 600 as const,
          },
          color: '#475569',
        },
      },
      y: {
        beginAtZero: true,
        max: maxValue,
        grid: {
          color: 'rgba(226, 232, 240, 0.8)',
        },
        ticks: {
          font: {
            family: 'Inter, sans-serif',
            size: 12,
          },
          color: '#64748b',
          callback: function (value) {
            return value + '%';
          },
        },
      },
    },
  };

  const ciData = {
    labels: ['对照组 (A)', '实验组 (B)'],
    datasets: [
      {
        label: '95% 置信区间下限',
        data: [controlCI[0], variantCI[0]],
        borderColor: 'transparent',
        backgroundColor: 'transparent',
      },
      {
        label: '95% 置信区间上限',
        data: [controlCI[1] - controlCI[0], variantCI[1] - variantCI[0]],
        borderColor: 'transparent',
        backgroundColor: 'transparent',
      },
    ],
  };

  const errorBarPlugin = {
    id: 'errorBarPlugin',
    afterDatasetsDraw: (chart: ChartJS<'bar'>) => {
      const ctx = chart.ctx;
      const chartArea = chart.chartArea;
      const xAxis = chart.scales.x;
      const yAxis = chart.scales.y;

      const barElement = chart.getDatasetMeta(0).data[0] as unknown as { width: number };
      const barWidth = barElement.width;
      const errorBarWidth = barWidth * 0.3;

      const datasets = [
        { center: controlRatePct, ci: controlCI, color: 'rgb(71, 85, 105)' },
        { center: variantRatePct, ci: variantCI, color: 'rgb(29, 78, 216)' },
      ];

      datasets.forEach((ds, index) => {
        const x = xAxis.getPixelForTick(index);
        const centerY = yAxis.getPixelForValue(ds.center);
        const lowerY = yAxis.getPixelForValue(ds.ci[0]);
        const upperY = yAxis.getPixelForValue(ds.ci[1]);

        ctx.save();
        ctx.strokeStyle = ds.color;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';

        ctx.beginPath();
        ctx.moveTo(x, lowerY);
        ctx.lineTo(x, upperY);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x - errorBarWidth, lowerY);
        ctx.lineTo(x + errorBarWidth, lowerY);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x - errorBarWidth, upperY);
        ctx.lineTo(x + errorBarWidth, upperY);
        ctx.stroke();

        ctx.fillStyle = ds.color;
        ctx.beginPath();
        ctx.arc(x, centerY, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      });
    },
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
      <div className="h-80">
        <Bar data={data} options={options} plugins={[errorBarPlugin]} />
      </div>
      <div className="mt-4 flex justify-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-slate-500"></div>
          <span className="text-slate-600">对照组 A: {formatPercentage(result.controlRate)}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-blue-500"></div>
          <span className="text-slate-600">实验组 B: {formatPercentage(result.variantRate)}</span>
        </div>
      </div>
      <p className="text-center text-xs text-slate-400 mt-2">
        误差线表示 95% 置信区间 | 柱状图顶部标记为转化率均值
      </p>
    </div>
  );
}
