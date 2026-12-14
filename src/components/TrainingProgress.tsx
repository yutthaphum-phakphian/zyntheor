import React from 'react';
import { VividCard } from './ui/VividCard';
import { TrendingDown, Layers, Activity, LineChart } from 'lucide-react';

export interface LossHistoryPoint {
  step: number;
  loss: number;
  loss_before?: number;
  loss_reduction_pct?: number;
  timestamp?: number;
}

interface TrainingProgressProps {
  trainResult: any;
  epochs: number;
  isTraining: boolean;
  lossHistory?: LossHistoryPoint[];
}

export const TrainingProgress: React.FC<TrainingProgressProps> = ({
  trainResult,
  epochs,
  isTraining,
  lossHistory = []
}) => {
  const lossBefore = trainResult?.loss_before ?? null;
  const lossAfter = trainResult?.loss_after ?? null;
  const reductionPct = trainResult?.loss_reduction_pct ?? null;
  const step = trainResult?.training_step ?? (lossHistory.length > 0 ? lossHistory[lossHistory.length - 1].step : 0);

  // Compute SVG coordinates for the real loss curve
  const points = lossHistory.length > 0 ? lossHistory : [];
  const minLoss = points.length > 0 ? Math.min(...points.map((p) => p.loss)) : 0;
  const maxLoss = points.length > 0 ? Math.max(...points.map((p) => p.loss)) : 5;
  const lossRange = Math.max(0.1, maxLoss - minLoss);

  const chartWidth = 500;
  const chartHeight = 120;
  const paddingX = 30;
  const paddingY = 20;

  const svgCoords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? chartWidth / 2
        : paddingX + (idx / (points.length - 1)) * (chartWidth - paddingX * 2);
    const normalizedY = (p.loss - minLoss) / lossRange;
    const y = chartHeight - paddingY - normalizedY * (chartHeight - paddingY * 2);
    return { x, y, ...p };
  });

  const pathD = svgCoords.length > 0
    ? svgCoords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')
    : '';

  const areaD = svgCoords.length > 0
    ? `${pathD} L ${svgCoords[svgCoords.length - 1].x.toFixed(1)} ${(chartHeight - paddingY).toFixed(1)} L ${svgCoords[0].x.toFixed(1)} ${(chartHeight - paddingY).toFixed(1)} Z`
    : '';

  return (
    <VividCard
      title="TrainingProgress & Native Loss Curves"
      subtitle="Real-time empirical loss reduction from native PyTorch & Transformer checkpoints"
      gradientAccent="emerald"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-xs font-mono text-[var(--brand-muted-silver)]">
          <LineChart className="w-4 h-4 text-[var(--brand-electric-cyan)]" />
          <span>Checkpoint Loss Trajectory ({points.length} recorded steps)</span>
        </div>
        <span className="px-2.5 py-1 rounded-md text-[10px] font-bold font-mono bg-[var(--app-surface)] text-[var(--brand-aurora-coral)] border border-[var(--brand-border)]">
          {isTraining ? 'TRAINING ACTIVE' : trainResult ? `STEP ${step} COMPLETE` : points.length > 0 ? `CHECKPOINT SYNCED (${points.length} STEPS)` : 'IDLE'}
        </span>
      </div>

      {/* SVG Real Loss Curve Chart */}
      {points.length > 0 ? (
        <div className="mb-4 p-3 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)]">
          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--brand-muted-silver)] mb-1.5">
            <span>Loss Peak: {maxLoss.toFixed(4)}</span>
            <span className="text-[var(--brand-electric-cyan)] font-bold">
              Min Loss: {minLoss.toFixed(4)} (Step #{points[points.length - 1].step})
            </span>
          </div>

          <div className="w-full overflow-hidden">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="w-full h-28 overflow-visible"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="lossGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--brand-electric-cyan)" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="var(--brand-electric-cyan)" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line
                x1={paddingX}
                y1={paddingY}
                x2={chartWidth - paddingX}
                y2={paddingY}
                stroke="var(--brand-border)"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <line
                x1={paddingX}
                y1={chartHeight / 2}
                x2={chartWidth - paddingX}
                y2={chartHeight / 2}
                stroke="var(--brand-border)"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <line
                x1={paddingX}
                y1={chartHeight - paddingY}
                x2={chartWidth - paddingX}
                y2={chartHeight - paddingY}
                stroke="var(--brand-border)"
                strokeWidth="1"
              />

              {/* Loss Area Fill */}
              {areaD && <path d={areaD} fill="url(#lossGradient)" />}

              {/* Loss Line */}
              {pathD && (
                <path
                  d={pathD}
                  fill="none"
                  stroke="var(--brand-electric-cyan)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Data Point Dots */}
              {svgCoords.map((coord, i) => (
                <g key={i}>
                  <circle
                    cx={coord.x}
                    cy={coord.y}
                    r={i === svgCoords.length - 1 ? 5 : 3.5}
                    fill={i === svgCoords.length - 1 ? 'var(--brand-aurora-coral)' : 'var(--brand-electric-cyan)'}
                    stroke="var(--app-bg)"
                    strokeWidth="1.5"
                  />
                  <text
                    x={coord.x}
                    y={coord.y - 7}
                    textAnchor="middle"
                    fill="var(--brand-soft-white)"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {coord.loss.toFixed(2)}
                  </text>
                  <text
                    x={coord.x}
                    y={chartHeight - 4}
                    textAnchor="middle"
                    fill="var(--brand-muted-silver)"
                    fontSize="8"
                    fontFamily="monospace"
                  >
                    s{coord.step}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      ) : (
        <div className="mb-4 p-4 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] text-center text-xs font-mono text-[var(--brand-muted-silver)]">
          Awaiting native training checkpoints to plot loss trajectory...
        </div>
      )}

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-3.5 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)]">
          <div className="flex items-center gap-1.5 text-xs text-[var(--brand-muted-silver)] mb-1">
            <TrendingDown className="w-3.5 h-3.5 text-[var(--brand-electric-cyan)]" />
            Cross-Entropy Loss
          </div>
          <div className="font-mono text-sm font-bold text-[var(--brand-soft-white)]">
            {lossBefore !== null && lossAfter !== null
              ? `${Number(lossBefore).toFixed(4)} → ${Number(lossAfter).toFixed(4)}`
              : points.length > 0
              ? `${points[0].loss.toFixed(4)} → ${points[points.length - 1].loss.toFixed(4)}`
              : 'Awaiting training run'}
          </div>
          {reductionPct !== null ? (
            <div className="text-[11px] font-mono text-[var(--brand-electric-cyan)] mt-1">
              -{Number(reductionPct).toFixed(2)}% reduction
            </div>
          ) : points.length > 1 ? (
            <div className="text-[11px] font-mono text-[var(--brand-electric-cyan)] mt-1">
              -{(((points[0].loss - points[points.length - 1].loss) / points[0].loss) * 100).toFixed(2)}% overall reduction
            </div>
          ) : null}
        </div>

        <div className="p-3.5 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)]">
          <div className="flex items-center gap-1.5 text-xs text-[var(--brand-muted-silver)] mb-1">
            <Layers className="w-3.5 h-3.5 text-[var(--brand-aurora-coral)]" />
            Epoch / Shard Status
          </div>
          <div className="font-mono text-sm font-bold text-[var(--brand-soft-white)]">
            {isTraining ? `Running ${epochs} epoch(s)...` : `Configured: ${epochs} epoch(s)`}
          </div>
          <div className="text-[11px] font-mono text-[var(--brand-muted-silver)] mt-1">
            Native PyTorch / Transformer Graph
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)]">
          <div className="flex items-center gap-1.5 text-xs text-[var(--brand-muted-silver)] mb-1">
            <Activity className="w-3.5 h-3.5 text-[var(--brand-electric-cyan)]" />
            Parameter Mutation Delta
          </div>
          <div className="font-mono text-sm font-bold text-[var(--brand-soft-white)]">
            {trainResult?.param_mutation_delta !== undefined
              ? Number(trainResult.param_mutation_delta).toExponential(3)
              : '0.000e+0'}
          </div>
          <div className="text-[11px] font-mono text-[var(--brand-muted-silver)] mt-1">
            Optimizer: NativeAdamW (weight decay 0.01)
          </div>
        </div>
      </div>
    </VividCard>
  );
};
