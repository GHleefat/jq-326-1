## 1. 架构设计

纯前端单页应用，所有计算逻辑在浏览器端完成，无需后端服务。

```mermaid
flowchart TD
    A["React UI层"] --> B["状态管理层 (React Hooks)"]
    B --> C["计算逻辑层"]
    C --> D["统计检验模块"]
    C --> E["数据可视化模块 (Chart.js)"]
    B --> F["输入验证模块"]
```

## 2. 技术描述

- **前端框架**: React@18 + TypeScript
- **构建工具**: Vite@5
- **样式方案**: TailwindCSS@3
- **图表库**: Chart.js@4 + react-chartjs-2
- **状态管理**: React useState/useEffect Hooks
- **字体**: Google Fonts (Playfair Display + Inter)
- **无需后端**：所有计算在前端完成，数据不存储

## 3. 目录结构

```
src/
├── components/
│   ├── InputForm.tsx        # 数据输入表单
│   ├── ResultCard.tsx       # 计算结果卡片
│   ├── ConversionChart.tsx  # 转化率对比图表
│   ├── Recommendation.tsx   # 测试建议模块
│   └── MetricItem.tsx       # 指标展示组件
├── utils/
│   ├── calculator.ts        # 核心计算逻辑
│   └── stats.ts             # 统计检验（Z检验）
├── types/
│   └── index.ts             # TypeScript类型定义
├── App.tsx                  # 主应用组件
├── main.tsx                 # 入口文件
└── index.css                # 全局样式
```

## 4. 路由定义

| 路由 | 用途 |
|------|------|
| / | 首页 - A/B测试计算器主界面 |

## 5. 核心计算逻辑

### 5.1 转化率计算
```
转化率 = 转化数 / 样本量 × 100%
```

### 5.2 提升幅度计算
```
绝对提升 = 实验组转化率 - 对照组转化率
相对提升 = (实验组转化率 - 对照组转化率) / 对照组转化率 × 100%
```

### 5.3 双样本Z检验（比例检验）
```
合并转化率 p = (转化数A + 转化数B) / (样本量A + 样本量B)
标准误 SE = √(p × (1-p) × (1/样本量A + 1/样本量B))
Z值 = (转化率B - 转化率A) / SE
P值 = 2 × (1 - Φ(|Z|))  // 双尾检验
```

### 5.4 置信区间计算
```
95%置信区间 = 转化率 ± 1.96 × √(转化率 × (1-转化率) / 样本量)
```

### 5.5 显著性判断
- P < 0.05 → 统计显著（95%置信度）
- P < 0.01 → 高度显著（99%置信度）
- P ≥ 0.05 → 不显著

## 6. 数据模型

```typescript
interface ABTestInput {
  controlSamples: number;      // 对照组样本量
  controlConversions: number;  // 对照组转化数
  variantSamples: number;      // 实验组样本量
  variantConversions: number;  // 实验组转化数
}

interface ABTestResult {
  controlRate: number;         // 对照组转化率
  variantRate: number;         // 实验组转化率
  absoluteLift: number;        // 绝对提升
  relativeLift: number;        // 相对提升
  zScore: number;              // Z值
  pValue: number;              // P值
  isSignificant: boolean;      // 是否显著
  confidenceLevel: string;     // 置信度描述
  controlCI: [number, number]; // 对照组95%置信区间
  variantCI: [number, number]; // 实验组95%置信区间
}
```

