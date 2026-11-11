import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';
import { Cpu, HardDrive, Zap, Activity } from 'lucide-react';

interface ResourceSample {
  timestamp: string;
  timeLabel: string;
  cpuPercent: number;
  gpuPercent: number;
  vramMb: number;
  vramMaxMb: number;
  ramUsedMb: number;
  ramTotalMb: number;
  tokensPerSec: number;
}

interface ResourceMonitorProps {
  history?: ResourceSample[];
  current?: ResourceSample;
}

export const ResourceMonitor: React.FC<ResourceMonitorProps> = ({ history = [], current }) => {
  const [activeMetric, setActiveMetric] = useState<'all' | 'compute' | 'vram'>('all');

  // Fallback defaults if history is empty
  const defaultHistory: ResourceSample[] = Array.from({ length: 10 }, (_, i) => ({
    timestamp: new Date(Date.now() - (9 - i) * 3000).toISOString(),
    timeLabel: new Date(Date.now() - (9 - i) * 3000).toTimeString().slice(0, 8),
    cpuPercent: 16 + Math.round(Math.sin(i) * 6),
    gpuPercent: 12 + Math.round(Math.cos(i) * 5),
    vramMb: 142.4,
    vramMaxMb: 512,
    ramUsedMb: 680,
    ramTotalMb: 4096,
    tokensPerSec: 42500
  }));

  const chartData = history.length > 0 ? history : defaultHistory;
  const latest = current || chartData[chartData.length - 1];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#17172B] border border-slate-700/80 p-3 rounded-xl shadow-xl text-xs font-mono space-y-1">
          <div className="text-slate-400 font-bold border-b border-slate-800 pb-1 mb-1">
            Time: {label}
          </div>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5" style={{ color: entry.color }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                {entry.name}:
              </span>
              <span className="font-bold text-white">
                {entry.value} {entry.dataKey === 'vramMb' ? 'MB' : '%'}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      {/* Header telemetry strips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-bold">
            <span className="flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-[#00D9FF]" /> CPU Load
            </span>
            <span className="text-[10px] text-emerald-600 font-mono">NOMINAL</span>
          </div>
          <div className="text-xl font-bold font-mono text-slate-900 mt-1 tabular-nums">
            {latest?.cpuPercent || 18}%
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">8 Local Cores</div>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-bold">
            <span className="flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-[#7957FF]" /> GPU Tensor Engine
            </span>
            <span className="text-[10px] text-purple-600 font-mono">LOCAL</span>
          </div>
          <div className="text-xl font-bold font-mono text-slate-900 mt-1 tabular-nums">
            {latest?.gpuPercent || 14}%
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">33.7M Matrix Ops</div>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-bold">
            <span className="flex items-center gap-1">
              <HardDrive className="w-3.5 h-3.5 text-[#F044C8]" /> Model VRAM
            </span>
            <span className="text-[10px] text-pink-600 font-mono">FLOAT32</span>
          </div>
          <div className="text-xl font-bold font-mono text-slate-900 mt-1 tabular-nums">
            {latest?.vramMb || 142.4} <span className="text-xs text-slate-500 font-normal">MB</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Cap: 512 MB Pool</div>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-bold">
            <span className="flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-[#A3E635]" /> Peak Throughput
            </span>
            <span className="text-[10px] text-emerald-600 font-mono">ZERO API</span>
          </div>
          <div className="text-xl font-bold font-mono text-slate-900 mt-1 tabular-nums">
            42.5k <span className="text-xs text-slate-500 font-normal">tok/s</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Zero Cloud Latency</div>
        </div>
      </div>

      {/* Metric Selector Tabs */}
      <div className="flex items-center justify-between pt-1">
        <div className="text-xs font-semibold text-slate-600">
          Real-Time Hardware & Model Execution Telemetry
        </div>
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs">
          <button
            onClick={() => setActiveMetric('all')}
            className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
              activeMetric === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Metrics
          </button>
          <button
            onClick={() => setActiveMetric('compute')}
            className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
              activeMetric === 'compute'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Compute (CPU/GPU)
          </button>
          <button
            onClick={() => setActiveMetric('vram')}
            className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
              activeMetric === 'vram'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Model VRAM
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-64 w-full bg-slate-50/50 rounded-2xl border border-slate-200/60 p-3 pt-5">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              {/* Electric Cyan gradient */}
              <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00D9FF" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#00D9FF" stopOpacity={0.0} />
              </linearGradient>
              {/* Royal Purple gradient */}
              <linearGradient id="colorGpu" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7957FF" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#7957FF" stopOpacity={0.0} />
              </linearGradient>
              {/* Magenta gradient */}
              <linearGradient id="colorVram" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F044C8" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#F044C8" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis
              dataKey="timeLabel"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10, fill: '#64748B' }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10, fill: '#64748B' }}
              domain={[0, activeMetric === 'vram' ? 300 : 100]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              wrapperStyle={{ fontSize: 11, paddingBottom: 8 }}
            />

            {(activeMetric === 'all' || activeMetric === 'compute') && (
              <Area
                type="monotone"
                dataKey="cpuPercent"
                name="CPU Load (%)"
                stroke="#00D9FF"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorCpu)"
              />
            )}

            {(activeMetric === 'all' || activeMetric === 'compute') && (
              <Area
                type="monotone"
                dataKey="gpuPercent"
                name="GPU Tensor (%)"
                stroke="#7957FF"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorGpu)"
              />
            )}

            {(activeMetric === 'all' || activeMetric === 'vram') && (
              <Area
                type="monotone"
                dataKey="vramMb"
                name="33.7M Model VRAM (MB)"
                stroke="#F044C8"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorVram)"
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
