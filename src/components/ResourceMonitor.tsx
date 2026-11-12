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
import { Cpu, HardDrive, Zap, Server, Activity } from 'lucide-react';
import { ResourceSample } from '../types';

interface ResourceMonitorProps {
  history?: ResourceSample[];
  current?: ResourceSample;
}

export const ResourceMonitor: React.FC<ResourceMonitorProps> = ({ history = [], current }) => {
  const [activeMetric, setActiveMetric] = useState<'all' | 'load' | 'process_memory' | 'system_ram'>('all');

  const chartData = history.length > 0 ? history : (current ? [current] : []);
  const latest = current || (chartData.length > 0 ? chartData[chartData.length - 1] : undefined);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[var(--app-surface)] border border-slate-700/80 p-3 rounded-xl shadow-xl text-xs font-mono space-y-1">
          <div className="text-slate-400 font-bold border-b border-slate-800 pb-1 mb-1">
            Timestamp: {label}
          </div>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5" style={{ color: entry.color }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                {entry.name}:
              </span>
              <span className="font-bold text-white">
                {entry.value} {entry.unit || ''}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const cpuCores = latest?.cpuCores || 1;
  const load1m = latest?.loadAvg1m ?? 0;
  const loadRatio = cpuCores > 0 ? (load1m / cpuCores) * 100 : 0;

  return (
    <div className="space-y-4">
      {/* Honest OS Telemetry Strips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Metric 1: System Load Average */}
        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-bold">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" /> System Load Avg
            </span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${loadRatio > 100 ? 'bg-rose-900/40 text-rose-400' : 'bg-cyan-900/40 text-cyan-400'}`}>
              {loadRatio > 100 ? 'SATURATED' : 'NOMINAL'}
            </span>
          </div>
          <div className="text-xl font-bold font-mono text-white mt-1.5 tabular-nums">
            {load1m.toFixed(2)}{' '}
            <span className="text-xs text-slate-400 font-normal">/ {cpuCores} cores</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-1 flex justify-between font-mono">
            <span>5m: {latest?.loadAvg5m?.toFixed(2) ?? '—'}</span>
            <span>15m: {latest?.loadAvg15m?.toFixed(2) ?? '—'}</span>
          </div>
        </div>

        {/* Metric 2: Process Node Heap */}
        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-bold">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Server className="w-3.5 h-3.5 text-cyan-400" /> Process Heap
            </span>
            <span className="text-[10px] text-cyan-400 font-mono px-1.5 py-0.5 rounded bg-cyan-950/40">
              NODE RSS
            </span>
          </div>
          <div className="text-xl font-bold font-mono text-white mt-1.5 tabular-nums">
            {latest?.processHeapUsedMb?.toFixed(1) ?? '—'}{' '}
            <span className="text-xs text-slate-400 font-normal">MB</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-1 flex justify-between font-mono">
            <span>Total: {latest?.processHeapTotalMb?.toFixed(1) ?? '—'} MB</span>
            <span>RSS: {latest?.processRssMb?.toFixed(1) ?? '—'} MB</span>
          </div>
        </div>

        {/* Metric 3: System Physical RAM */}
        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-bold">
            <span className="flex items-center gap-1.5 text-slate-300">
              <HardDrive className="w-3.5 h-3.5 text-indigo-400" /> Host Memory
            </span>
            <span className="text-[10px] text-indigo-400 font-mono px-1.5 py-0.5 rounded bg-indigo-950/40">
              PHYSICAL
            </span>
          </div>
          <div className="text-xl font-bold font-mono text-white mt-1.5 tabular-nums">
            {latest?.systemRamUsedMb ? Math.round(latest.systemRamUsedMb) : '—'}{' '}
            <span className="text-xs text-slate-400 font-normal">/ {latest?.systemRamTotalMb ? Math.round(latest.systemRamTotalMb) : '—'} MB</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-1 font-mono">
            Free: {latest?.systemRamFreeMb ? Math.round(latest.systemRamFreeMb) : '—'} MB available
          </div>
        </div>

        {/* Metric 4: Real Measured Throughput */}
        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-bold">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Zap className="w-3.5 h-3.5 text-rose-400" /> Measured Speed
            </span>
            <span className="text-[10px] text-cyan-400 font-mono px-1.5 py-0.5 rounded bg-cyan-950/40">
              FIRST-PARTY
            </span>
          </div>
          <div className="text-xl font-bold font-mono text-white mt-1.5 tabular-nums">
            {latest?.tokensPerSec && latest.tokensPerSec > 0 ? (
              <>
                {latest.tokensPerSec.toFixed(1)}{' '}
                <span className="text-xs text-slate-400 font-normal">tok/s</span>
              </>
            ) : (
              <span className="text-sm text-slate-400 font-normal">Standby</span>
            )}
          </div>
          <div className="text-[10px] text-slate-400 mt-1 font-mono">
            {latest?.lastInferenceLatencyMs ? (
              `Last Latency: ${latest.lastInferenceLatencyMs.toFixed(0)} ms`
            ) : (
              'Awaiting inference trace'
            )}
          </div>
        </div>
      </div>

      {/* Telemetry Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/60">
        <div className="text-xs font-medium text-slate-400 flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-cyan-400" />
          <span>Real OS & Process Runtime Metrics (Zero Simulation)</span>
        </div>
        <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-lg text-xs border border-slate-800">
          <button
            onClick={() => setActiveMetric('all')}
            className={`px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer ${
              activeMetric === 'all'
                ? 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setActiveMetric('load')}
            className={`px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer ${
              activeMetric === 'load'
                ? 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            System Load (1m)
          </button>
          <button
            onClick={() => setActiveMetric('process_memory')}
            className={`px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer ${
              activeMetric === 'process_memory'
                ? 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Process Heap & RSS
          </button>
          <button
            onClick={() => setActiveMetric('system_ram')}
            className={`px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer ${
              activeMetric === 'system_ram'
                ? 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Host RAM
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-64 w-full bg-slate-950/60 rounded-2xl border border-slate-800/80 p-3 pt-5">
        {chartData.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs">
            <Activity className="w-6 h-6 mb-2 text-slate-600 animate-pulse" />
            <span>Collecting initial real-time OS telemetry samples...</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorLoad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--brand-electric-cyan)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="var(--brand-electric-cyan)" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorHeap" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorRss" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--brand-cosmic-violet)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="var(--brand-cosmic-violet)" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorRam" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--brand-aurora-coral)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="var(--brand-aurora-coral)" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1E293B" />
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
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="top"
                align="right"
                iconType="circle"
                wrapperStyle={{ fontSize: 11, paddingBottom: 8 }}
              />

              {(activeMetric === 'all' || activeMetric === 'load') && (
                <Area
                  type="monotone"
                  dataKey="loadAvg1m"
                  name="Load Avg (1m)"
                  stroke="var(--brand-electric-cyan)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorLoad)"
                />
              )}

              {(activeMetric === 'all' || activeMetric === 'process_memory') && (
                <Area
                  type="monotone"
                  dataKey="processHeapUsedMb"
                  name="Heap Used (MB)"
                  stroke="#06B6D4"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorHeap)"
                />
              )}

              {(activeMetric === 'all' || activeMetric === 'process_memory') && (
                <Area
                  type="monotone"
                  dataKey="processRssMb"
                  name="Process RSS (MB)"
                  stroke="var(--brand-cosmic-violet)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorRss)"
                />
              )}

              {(activeMetric === 'system_ram') && (
                <Area
                  type="monotone"
                  dataKey="systemRamUsedMb"
                  name="Host RAM Used (MB)"
                  stroke="var(--brand-aurora-coral)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorRam)"
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
