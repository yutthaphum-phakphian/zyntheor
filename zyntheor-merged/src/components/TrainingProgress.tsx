import React from 'react';
import { VividCard } from './ui/VividCard';
import { TrendingDown, Layers, Activity } from 'lucide-react';

interface TrainingProgressProps {
  trainResult: any;
  epochs: number;
  isTraining: boolean;
}

export const TrainingProgress: React.FC<TrainingProgressProps> = ({
  trainResult,
  epochs,
  isTraining
}) => {
  const lossBefore = trainResult?.loss_before ?? null;
  const lossAfter = trainResult?.loss_after ?? null;
  const reductionPct = trainResult?.loss_reduction_pct ?? null;
  const step = trainResult?.training_step ?? 0;

  return (
    <VividCard
      title="TrainingProgress"
      subtitle="Loss curves, gradient norms & current epoch/shard status"
      gradientAccent="emerald"
    >
      <div className="flex justify-end mb-3">
        <span className="px-2.5 py-1 rounded-md text-[10px] font-bold font-mono bg-[#102B25] text-[#FFB454] border border-[#24483D]">
          {isTraining ? 'TRAINING ACTIVE' : trainResult ? `STEP ${step} COMPLETE` : 'IDLE (PARTIAL)'}
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-3.5 rounded-xl bg-[#0D211E] border border-[#24483D]">
          <div className="flex items-center gap-1.5 text-xs text-[#A7BDB2] mb-1">
            <TrendingDown className="w-3.5 h-3.5 text-[#10B981]" />
            Cross-Entropy Loss
          </div>
          <div className="font-mono text-sm font-bold text-[#F0F7F3]">
            {lossBefore !== null && lossAfter !== null
              ? `${Number(lossBefore).toFixed(4)} → ${Number(lossAfter).toFixed(4)}`
              : 'Awaiting training run'}
          </div>
          {reductionPct !== null && (
            <div className="text-[11px] font-mono text-[#10B981] mt-1">
              -{Number(reductionPct).toFixed(2)}% reduction
            </div>
          )}
        </div>

        <div className="p-3.5 rounded-xl bg-[#0D211E] border border-[#24483D]">
          <div className="flex items-center gap-1.5 text-xs text-[#A7BDB2] mb-1">
            <Layers className="w-3.5 h-3.5 text-[#F59E0B]" />
            Epoch / Shard Status
          </div>
          <div className="font-mono text-sm font-bold text-[#F0F7F3]">
            {isTraining ? `Running ${epochs} epoch(s)...` : `Configured: ${epochs} epoch(s)`}
          </div>
          <div className="text-[11px] font-mono text-[#A7BDB2] mt-1">
            Sharding: 12-Block Layer-Wise (PARTIAL)
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#0D211E] border border-[#24483D]">
          <div className="flex items-center gap-1.5 text-xs text-[#A7BDB2] mb-1">
            <Activity className="w-3.5 h-3.5 text-[#10B981]" />
            Parameter Mutation Delta
          </div>
          <div className="font-mono text-sm font-bold text-[#F0F7F3]">
            {trainResult?.param_mutation_delta !== undefined
              ? Number(trainResult.param_mutation_delta).toExponential(3)
              : '0.000e+0'}
          </div>
          <div className="text-[11px] font-mono text-[#A7BDB2] mt-1">
            Optimizer: NativeAdamW
          </div>
        </div>
      </div>
    </VividCard>
  );
};
