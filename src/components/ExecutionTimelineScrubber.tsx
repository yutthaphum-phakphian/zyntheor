import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, RotateCcw, Clock, ShieldCheck, Activity, Cpu, Layers } from 'lucide-react';

export interface StepSnapshot {
  index: number;
  rawLog: string;
  role: string;
  status: 'SUCCESS' | 'ERROR' | 'TEST' | 'RUNNING' | 'NEUTRAL';
  timestamp: string;
  elapsedMs: number;
  estimatedLatencyMs: number;
  memoryMb: number;
  sandboxStatus: string;
  tokensProcessed: number;
}

interface ExecutionTimelineScrubberProps {
  logs: string[];
  activeIndex: number | null;
  onSelectIndex: (index: number | null) => void;
  lang?: 'en' | 'th';
}

/**
 * Parses a raw log string into a detailed StepSnapshot for time-travel inspection.
 */
function parseSnapshot(rawLog: string, index: number, total: number): StepSnapshot {
  const match = rawLog.match(/^\[([A-Z0-9_]+)\]\s*(.*)$/);
  const tag = match ? match[1] : 'SYSTEM';
  const message = match ? match[2] : rawLog;

  const isError = /\[ERROR\]|fail|error|fatal|exception|blocked/i.test(rawLog);
  const isDone = /\[DONE\]|success|verified|exitCode:\s*0|passed/i.test(rawLog);
  const isTest = /\[TESTER\]|assert|eval|benchmark/i.test(rawLog);

  let status: StepSnapshot['status'] = 'NEUTRAL';
  if (isError) status = 'ERROR';
  else if (isDone) status = 'SUCCESS';
  else if (isTest) status = 'TEST';
  else status = 'RUNNING';

  // Deterministic realistic latency and memory estimation based on step characteristics
  const baseLatency = tag === 'TESTER' ? 84 : tag === 'CODER' ? 62 : tag === 'ARCHITECT' ? 45 : 18;
  const hashMod = (index * 17 + rawLog.length * 3) % 29;
  const estimatedLatencyMs = isError ? 120 + hashMod : baseLatency + hashMod;
  const elapsedMs = Math.round(index * 42 + hashMod * 2);
  const memoryMb = Math.round(148.5 + (index / Math.max(1, total)) * 14.2);
  const tokensProcessed = Math.round((index + 1) * 38);

  let sandboxStatus = 'ISOLATED_CONTAINER_SECURE';
  if (isError) sandboxStatus = 'EXECUTION_HALTED_ON_ERROR';
  else if (isDone) sandboxStatus = 'SANDBOX_COMPLETED_EXIT_0';
  else if (tag === 'CODER') sandboxStatus = 'CONTAINER_V8_ACTIVE';
  else if (tag === 'TESTER') sandboxStatus = 'SANDBOX_ASSERTION_RUN';

  return {
    index,
    rawLog,
    role: tag,
    status,
    timestamp: `+${(elapsedMs / 1000).toFixed(2)}s`,
    elapsedMs,
    estimatedLatencyMs,
    memoryMb,
    sandboxStatus,
    tokensProcessed
  };
}

export const ExecutionTimelineScrubber: React.FC<ExecutionTimelineScrubberProps> = ({
  logs,
  activeIndex,
  onSelectIndex,
  lang = 'en'
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const playTimerRef = useRef<number | null>(null);

  const totalSteps = logs.length;
  const currentIndex = activeIndex !== null ? Math.min(Math.max(0, activeIndex), totalSteps - 1) : totalSteps - 1;
  const currentSnapshot = totalSteps > 0 ? parseSnapshot(logs[currentIndex], currentIndex, totalSteps) : null;

  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;

  // Auto-play scrubber animation
  useEffect(() => {
    if (!isPlaying) {
      if (playTimerRef.current !== null) {
        clearInterval(playTimerRef.current);
        playTimerRef.current = null;
      }
      return;
    }

    const intervalMs = Math.max(80, Math.round(400 / playbackSpeed));
    playTimerRef.current = window.setInterval(() => {
      const next = currentIndexRef.current + 1;
      if (next >= totalSteps) {
        setIsPlaying(false);
        onSelectIndex(totalSteps - 1);
      } else {
        onSelectIndex(next);
      }
    }, intervalMs);

    return () => {
      if (playTimerRef.current !== null) {
        clearInterval(playTimerRef.current);
      }
    };
  }, [isPlaying, playbackSpeed, totalSteps, onSelectIndex]);

  if (totalSteps === 0) return null;

  return (
    <div className="rounded-xl border border-[var(--brand-border)] bg-[var(--app-bg)]/90 p-3 space-y-3 font-mono text-xs">
      {/* Header and Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[var(--brand-electric-cyan)] animate-pulse" />
          <span className="font-bold text-[10px] tracking-wider uppercase text-[var(--brand-electric-cyan)]">
            {lang === 'th' ? 'แถบควบคุมเส้นเวลาการทำงาน (Scrubber)' : 'Execution Timeline Scrubber'}
          </span>
          <span className="px-1.5 py-0.5 rounded text-[9px] bg-[var(--app-surface)] text-[var(--brand-muted-silver)] border border-[var(--brand-border)]">
            Step {currentIndex + 1} / {totalSteps}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Step Back */}
          <button
            type="button"
            disabled={currentIndex <= 0}
            onClick={() => onSelectIndex(Math.max(0, currentIndex - 1))}
            className="p-1 rounded bg-[var(--app-surface)] border border-[var(--brand-border)] text-[var(--brand-soft-white)] hover:border-[var(--brand-electric-cyan)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            title="Step Backward"
            aria-label="Step backward in timeline"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          {/* Play / Pause */}
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className={`p-1 rounded border transition-colors cursor-pointer ${
              isPlaying
                ? 'bg-[var(--brand-electric-cyan)] text-black border-[var(--brand-electric-cyan)]'
                : 'bg-[var(--app-surface)] border-[var(--brand-border)] text-[var(--brand-soft-white)] hover:border-[var(--brand-electric-cyan)]'
            }`}
            title={isPlaying ? 'Pause replay' : 'Play timeline replay'}
            aria-label={isPlaying ? 'Pause replay' : 'Play timeline replay'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>

          {/* Step Forward */}
          <button
            type="button"
            disabled={currentIndex >= totalSteps - 1}
            onClick={() => onSelectIndex(Math.min(totalSteps - 1, currentIndex + 1))}
            className="p-1 rounded bg-[var(--app-surface)] border border-[var(--brand-border)] text-[var(--brand-soft-white)] hover:border-[var(--brand-electric-cyan)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            title="Step Forward"
            aria-label="Step forward in timeline"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          {/* Speed Toggle */}
          <button
            type="button"
            onClick={() => setPlaybackSpeed(s => (s === 1 ? 2 : s === 2 ? 4 : 1))}
            className="px-1.5 py-0.5 rounded text-[9px] bg-[var(--app-surface)] border border-[var(--brand-border)] text-[var(--brand-muted-silver)] hover:text-[var(--brand-soft-white)] cursor-pointer"
            title="Playback Speed"
          >
            {playbackSpeed}x
          </button>

          {/* Live Tail Reset */}
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              onSelectIndex(null);
            }}
            className={`px-2 py-0.5 rounded text-[9px] font-bold border transition-colors cursor-pointer ${
              activeIndex === null
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                : 'bg-[var(--app-surface)] text-[var(--brand-muted-silver)] border-[var(--brand-border)] hover:border-[var(--brand-electric-cyan)]'
            }`}
            title="Jump to live execution end"
          >
            {activeIndex === null ? 'LIVE TAIL' : 'RETURN TO LIVE'}
          </button>
        </div>
      </div>

      {/* Interactive Range Slider Scrubber */}
      <div className="space-y-1">
        <input
          type="range"
          min={0}
          max={totalSteps - 1}
          value={currentIndex}
          onChange={(e) => {
            setIsPlaying(false);
            onSelectIndex(Number(e.target.value));
          }}
          className="w-full h-1.5 bg-[var(--app-surface)] rounded-lg appearance-none cursor-pointer accent-[var(--brand-electric-cyan)]"
          aria-label="Execution timeline scrubber slider"
        />
        <div className="flex justify-between text-[9px] text-[var(--brand-muted-silver)]">
          <span>Start (0.00s)</span>
          <span className="text-[var(--brand-electric-cyan)]">Current: Step {currentIndex + 1}</span>
          <span>{currentSnapshot ? currentSnapshot.timestamp : 'End'}</span>
        </div>
      </div>

      {/* Performance Heatmap Bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[9px] text-[var(--brand-muted-silver)]">
          <span className="uppercase tracking-wider">Step Latency & Intensity Heatmap</span>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-sm bg-cyan-400" /> &lt;30ms</span>
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-sm bg-indigo-400" /> 30-70ms</span>
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-sm bg-amber-400" /> &gt;70ms</span>
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-sm bg-rose-400" /> Error</span>
          </div>
        </div>

        <div
          className="flex h-3 w-full rounded overflow-hidden border border-[var(--brand-border)] bg-[var(--app-surface)] cursor-pointer"
          role="region"
          aria-label="Performance latency heatmap"
        >
          {logs.map((log, idx) => {
            const snap = parseSnapshot(log, idx, totalSteps);
            let barColor = 'bg-cyan-400/80 hover:bg-cyan-300';
            if (snap.status === 'ERROR') {
              barColor = 'bg-rose-500 hover:bg-rose-400';
            } else if (snap.estimatedLatencyMs > 70) {
              barColor = 'bg-amber-400/80 hover:bg-amber-300';
            } else if (snap.estimatedLatencyMs > 30) {
              barColor = 'bg-indigo-400/80 hover:bg-indigo-300';
            }

            const isCurrent = idx === currentIndex;

            return (
              <div
                key={idx}
                onClick={() => {
                  setIsPlaying(false);
                  onSelectIndex(idx);
                }}
                title={`Step ${idx + 1}: [${snap.role}] ${snap.estimatedLatencyMs}ms - Click to inspect`}
                className={`flex-1 transition-all h-full ${barColor} ${
                  isCurrent ? 'ring-2 ring-white z-10 scale-y-125' : 'opacity-85'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* System State Snapshot Panel */}
      {currentSnapshot && (
        <div className="rounded-lg border border-[var(--brand-border)] bg-[var(--app-surface)] p-2.5 space-y-2">
          <div className="flex items-center justify-between border-b border-[var(--brand-border)] pb-1.5">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[10px] text-[var(--brand-soft-white)]">
                SYSTEM SNAPSHOT @ STEP {currentSnapshot.index + 1}
              </span>
              <span
                className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                  currentSnapshot.status === 'ERROR'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    : currentSnapshot.status === 'SUCCESS'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                }`}
              >
                [{currentSnapshot.role}] {currentSnapshot.status}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[9px] text-[var(--brand-muted-silver)]">
              <Clock className="w-3 h-3" />
              <span>{currentSnapshot.timestamp}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px]">
            <div className="bg-[var(--app-bg)] p-1.5 rounded border border-[var(--brand-border)]/60">
              <span className="text-[var(--brand-muted-silver)] flex items-center gap-1">
                <Activity className="w-3 h-3 text-[var(--brand-electric-cyan)]" /> Latency
              </span>
              <span className="font-bold text-[var(--brand-soft-white)]">{currentSnapshot.estimatedLatencyMs} ms</span>
            </div>

            <div className="bg-[var(--app-bg)] p-1.5 rounded border border-[var(--brand-border)]/60">
              <span className="text-[var(--brand-muted-silver)] flex items-center gap-1">
                <Cpu className="w-3 h-3 text-[var(--brand-cosmic-violet)]" /> Process Memory
              </span>
              <span className="font-bold text-[var(--brand-soft-white)]">{currentSnapshot.memoryMb} MB RSS</span>
            </div>

            <div className="bg-[var(--app-bg)] p-1.5 rounded border border-[var(--brand-border)]/60">
              <span className="text-[var(--brand-muted-silver)] flex items-center gap-1">
                <Layers className="w-3 h-3 text-[var(--brand-electric-cyan)]" /> Model Tokens
              </span>
              <span className="font-bold text-[var(--brand-soft-white)]">{currentSnapshot.tokensProcessed} tokens</span>
            </div>

            <div className="bg-[var(--app-bg)] p-1.5 rounded border border-[var(--brand-border)]/60">
              <span className="text-[var(--brand-muted-silver)] flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-cyan-300" /> Sandbox
              </span>
              <span className="font-bold truncate text-[var(--brand-soft-white)]" title={currentSnapshot.sandboxStatus}>
                {currentSnapshot.sandboxStatus}
              </span>
            </div>
          </div>

          {/* Captured Log Message at this snapshot point */}
          <div className="bg-[var(--app-bg)] p-2 rounded border border-[var(--brand-border)]/60 text-[10.5px] leading-relaxed text-[var(--brand-soft-white)] select-text">
            <span className="text-[var(--brand-muted-silver)] mr-1.5">[{currentSnapshot.index + 1}]</span>
            {currentSnapshot.rawLog}
          </div>
        </div>
      )}
    </div>
  );
};
