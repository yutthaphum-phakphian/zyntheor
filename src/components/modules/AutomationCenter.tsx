import React, { useState, useEffect } from 'react';
import { VividCard } from '../ui/VividCard';
import { MetricCard } from '../ui/MetricCard';
import { StatusBadge } from '../ui/StatusBadge';
import { Zap, Play, Clock, CheckCircle2, ShieldCheck, RefreshCw, Terminal, Check, GitCompare, Sliders, Code2, AlertTriangle, Layers, Eye } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';

interface ScheduledJob {
  id: string;
  name: string;
  schedule: string;
  trigger: string;
  status: 'VERIFIED' | 'IMPLEMENTED' | 'RUNNING' | 'ERROR';
  lastRun: string;
  lastDurationMs: number;
  target: string;
  evidence?: string;
  runCount: number;
}

export const AutomationCenter: React.FC = () => {
  const { lang } = useLanguage();
  const { authHeaders } = useAuth();
  const [jobs, setJobs] = useState<ScheduledJob[]>([]);
  const [isExecutingAll, setIsExecutingAll] = useState(false);
  const [runningJobId, setRunningJobId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Multi-Run Mode State
  const [multiRunGoal, setMultiRunGoal] = useState('Build In-Memory LRU Cache with TTL');
  const [multiRunSeeds, setMultiRunSeeds] = useState('42, 137, 2026');
  const [isMultiRunning, setIsMultiRunning] = useState(false);
  const [multiRunLogs, setMultiRunLogs] = useState<string[]>([]);
  const [multiRunReport, setMultiRunReport] = useState<any | null>(null);
  const [selectedRunIndex, setSelectedRunIndex] = useState<number | 'summary'>('summary');

  const fetchJobs = async () => {
    try {
      const res = await fetch('/api/automation/jobs', {
        headers: { ...authHeaders() }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.jobs) {
          setJobs(data.jobs);
        }
      }
    } catch (err: any) {
      console.error('Failed to load automation jobs:', err);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const triggerJob = async (jobId: string) => {
    setRunningJobId(jobId);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/automation/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ jobId })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.jobs) setJobs(data.jobs);
      } else {
        const data = await res.json().catch(() => ({}));
        setErrorMsg(data.error || 'Job execution failed');
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setRunningJobId(null);
    }
  };

  const triggerAll = async () => {
    setIsExecutingAll(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/automation/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({})
      });
      if (res.ok) {
        const data = await res.json();
        if (data.jobs) setJobs(data.jobs);
      } else {
        const data = await res.json().catch(() => ({}));
        setErrorMsg(data.error || 'Batch execution failed');
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsExecutingAll(false);
    }
  };

  const executeMultiRunComparison = async () => {
    setIsMultiRunning(true);
    setMultiRunLogs([]);
    setMultiRunReport(null);
    setSelectedRunIndex('summary');
    setErrorMsg(null);

    try {
      const parsedSeeds = multiRunSeeds
        .split(',')
        .map((s) => parseInt(s.trim(), 10))
        .filter((n) => !isNaN(n));
      const seedsPayload = parsedSeeds.length > 0 ? parsedSeeds : [42, 137, 2026];

      const res = await fetch('/api/agent/multi-run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders()
        },
        body: JSON.stringify({
          goal: multiRunGoal,
          seeds: seedsPayload
        })
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP error ${res.status}`);
      }

      if (!res.body) {
        throw new Error('Streaming not supported by response');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const event = JSON.parse(line);
            if (event.type === 'final_report') {
              setMultiRunReport(event.data);
            } else if (event.message) {
              setMultiRunLogs((prev) => [...prev, `[${event.role || event.type.toUpperCase()}] ${event.message}`]);
            }
          } catch {
            // ignore non-json line
          }
        }
      }
    } catch (err: any) {
      setErrorMsg(`Multi-Run Error: ${err.message}`);
    } finally {
      setIsMultiRunning(false);
    }
  };

  const verifiedCount = jobs.filter(j => j.status === 'VERIFIED').length;
  const totalRuns = jobs.reduce((acc, j) => acc + (j.runCount || 0), 0);

  return (
    <div className="space-y-8">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <MetricCard
          title={lang === 'th' ? 'งานที่ดูแลในระบบ' : 'Managed Pipelines'}
          value={`${jobs.length} Active Jobs`}
          subtitle={lang === 'th' ? 'In-Memory Server Scheduler ทำงานจริง' : 'Server-Side Scheduler Active'}
          icon={<Zap className="w-5 h-5 text-[var(--brand-aurora-coral)]" />}
          accentColor="orange"
        />
        <MetricCard
          title={lang === 'th' ? 'การรันงานจริงที่ยืนยัน' : 'Verified Executions'}
          value={`${verifiedCount} / ${jobs.length} Verified`}
          subtitle={lang === 'th' ? `ประมวลผลแล้ว ${totalRuns} ครั้งพร้อมบันทึก Audit` : `${totalRuns} executions logged to SHA-256 ledger`}
          icon={<Clock className="w-5 h-5 text-[var(--brand-aurora-cyan)]" />}
          accentColor="cyan"
        />
        <MetricCard
          title={lang === 'th' ? 'การรักษาความปลอดภัย Sandbox' : 'Sandbox Guardrails'}
          value="Air-Gapped"
          subtitle={lang === 'th' ? 'ToolGateway ป้องกัน Path Traversal' : 'ToolGateway Chroot Barrier Active'}
          icon={<ShieldCheck className="w-5 h-5 text-emerald-400" />}
          accentColor="lime"
        />
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
          {errorMsg}
        </div>
      )}

      {/* Multi-Run Autonomous Comparison Suite */}
      <VividCard
        title={lang === 'th' ? 'โหมดรันเปรียบเทียบหลายรอบ (Multi-Run Comparison Suite)' : 'Multi-Run Autonomous Comparison Suite'}
        subtitle={lang === 'th' ? 'ทดสอบเป้าหมายเดียวกันหลายรอบด้วย Random Seeds ต่างกัน เพื่อวัดความเสถียรและความสอดคล้องของผลลัพธ์' : 'Execute the same goal across independent randomness seeds to evaluate algorithmic determinism and variance'}
        gradientAccent="cyan"
      >
        <div className="space-y-5">
          {/* Controls: Goal input & Seeds */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-bold text-[var(--app-text-secondary)]">
                {lang === 'th' ? 'เป้าหมายงานของ Autonomous Agent' : 'Task Specification & Goal'}
              </label>
              <input
                type="text"
                value={multiRunGoal}
                onChange={(e) => setMultiRunGoal(e.target.value)}
                placeholder="E.g. Build In-Memory LRU Cache with TTL"
                className="w-full px-3.5 py-2 text-xs rounded-xl font-medium border border-[var(--app-card-border)] bg-[var(--app-input-bg)] text-[var(--app-text-primary)] focus:outline-none focus:border-[var(--brand-electric-cyan)] transition-colors"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[var(--app-text-secondary)]">
                {lang === 'th' ? 'Randomness Seeds (คั่นด้วยจุลภาค)' : 'Randomness Seeds (comma-separated)'}
              </label>
              <input
                type="text"
                value={multiRunSeeds}
                onChange={(e) => setMultiRunSeeds(e.target.value)}
                placeholder="42, 137, 2026"
                className="w-full px-3.5 py-2 text-xs rounded-xl font-mono border border-[var(--app-card-border)] bg-[var(--app-input-bg)] text-[var(--app-text-primary)] focus:outline-none focus:border-[var(--brand-electric-cyan)] transition-colors"
              />
            </div>
          </div>

          {/* Preset Buttons & Action */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs text-[var(--app-text-secondary)]">
              <span>{lang === 'th' ? 'ชุด Seeds แนะนำ:' : 'Preset Seeds:'}</span>
              <button
                type="button"
                onClick={() => setMultiRunSeeds('42, 137, 2026')}
                className="px-2 py-0.5 rounded text-[11px] font-mono bg-[var(--app-card)] hover:bg-[var(--app-surface-elevated)] border border-[var(--app-card-border)] text-cyan-400 cursor-pointer"
              >
                [42, 137, 2026]
              </button>
              <button
                type="button"
                onClick={() => setMultiRunSeeds('101, 503, 997')}
                className="px-2 py-0.5 rounded text-[11px] font-mono bg-[var(--app-card)] hover:bg-[var(--app-surface-elevated)] border border-[var(--app-card-border)] text-purple-400 cursor-pointer"
              >
                [101, 503, 997]
              </button>
            </div>

            <button
              type="button"
              onClick={executeMultiRunComparison}
              disabled={isMultiRunning || !multiRunGoal.trim()}
              className="flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-slate-900 bg-[var(--brand-electric-cyan)] hover:bg-cyan-300 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
            >
              {isMultiRunning ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-900" />
                  <span>{lang === 'th' ? 'กำลังรันเปรียบเทียบ Multi-Run...' : 'Executing Multi-Run Suite...'}</span>
                </>
              ) : (
                <>
                  <GitCompare className="w-4 h-4 text-slate-900" />
                  <span>{lang === 'th' ? 'รันเปรียบเทียบ Multi-Run ตอนนี้' : 'Execute Multi-Run Comparison'}</span>
                </>
              )}
            </button>
          </div>

          {/* Live Progress Logs when running */}
          {isMultiRunning && multiRunLogs.length > 0 && (
            <div className="p-3.5 rounded-xl bg-black/60 border border-[var(--app-card-border)] font-mono text-xs max-h-48 overflow-y-auto space-y-1">
              <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                Live Multi-Run Execution Stream
              </div>
              {multiRunLogs.slice(-8).map((log, idx) => (
                <div key={idx} className="text-slate-300 text-[11px] truncate">
                  {log}
                </div>
              ))}
            </div>
          )}

          {/* Multi-Run Comparison Report Display */}
          {multiRunReport && (
            <div className="space-y-4 pt-2 border-t border-[var(--app-card-border)]">
              {/* Verdict & Metrics Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-[var(--app-input-bg)] border border-[var(--app-card-border)]">
                  <div className="text-[10px] uppercase font-mono text-[var(--app-text-secondary)]">Consistency Score</div>
                  <div className="text-lg font-extrabold text-cyan-400 font-mono mt-0.5">
                    {multiRunReport.consistencyScorePct}%
                  </div>
                  <div className="text-[10px] text-[var(--app-text-secondary)]">{multiRunReport.successfulRuns}/{multiRunReport.totalRuns} passed</div>
                </div>

                <div className="p-3 rounded-xl bg-[var(--app-input-bg)] border border-[var(--app-card-border)]">
                  <div className="text-[10px] uppercase font-mono text-[var(--app-text-secondary)]">Stability Verdict</div>
                  <div className={`text-sm font-extrabold font-mono mt-1 ${
                    multiRunReport.stabilityVerdict === 'DETERMINISTIC' ? 'text-emerald-400' :
                    multiRunReport.stabilityVerdict === 'HIGH_STABILITY' ? 'text-cyan-400' :
                    'text-amber-400'
                  }`}>
                    {multiRunReport.stabilityVerdict}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[var(--app-input-bg)] border border-[var(--app-card-border)]">
                  <div className="text-[10px] uppercase font-mono text-[var(--app-text-secondary)]">Avg Execution Time</div>
                  <div className="text-lg font-extrabold text-purple-400 font-mono mt-0.5">
                    {multiRunReport.averageDurationMs}ms
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[var(--app-input-bg)] border border-[var(--app-card-border)]">
                  <div className="text-[10px] uppercase font-mono text-[var(--app-text-secondary)]">Total Evaluated Seeds</div>
                  <div className="text-lg font-extrabold text-[var(--app-text-primary)] font-mono mt-0.5">
                    {multiRunReport.seeds.length}
                  </div>
                </div>
              </div>

              {/* Divergence Analysis Card */}
              <div className="p-3.5 rounded-xl bg-cyan-950/20 border border-cyan-500/30 text-xs text-cyan-200">
                <div className="font-bold mb-1 flex items-center gap-1.5 text-cyan-400">
                  <GitCompare className="w-3.5 h-3.5" />
                  {lang === 'th' ? 'การวิเคราะห์ความสอดคล้องและการแปรผัน (Divergence Analysis):' : 'Divergence & Stability Analysis:'}
                </div>
                <p className="leading-relaxed font-mono text-[11px] text-slate-300">{multiRunReport.divergenceAnalysis}</p>
              </div>

              {/* Comparison Table Across Seeds */}
              <div className="overflow-x-auto rounded-xl border border-[var(--app-card-border)]">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="bg-[var(--app-input-bg)] text-[var(--app-text-secondary)] border-b border-[var(--app-card-border)]">
                      <th className="py-2.5 px-3">Run #</th>
                      <th className="py-2.5 px-3">Randomness Seed</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Exit Code</th>
                      <th className="py-2.5 px-3">Review</th>
                      <th className="py-2.5 px-3">Retries</th>
                      <th className="py-2.5 px-3">Latency</th>
                      <th className="py-2.5 px-3">Code Bytes</th>
                      <th className="py-2.5 px-3 text-right">Inspect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--app-card-border)] bg-[var(--app-card)]">
                    {multiRunReport.comparisonSummary.map((row: any) => (
                      <tr key={row.run} className="hover:bg-[var(--app-surface-elevated)] transition-colors">
                        <td className="py-2.5 px-3 font-bold text-[var(--app-text-primary)]">Run {row.run}</td>
                        <td className="py-2.5 px-3 text-cyan-400 font-bold">{row.seed}</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            row.status === 'PASS' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                          }`}>
                            {row.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-300">{row.exitCode}</td>
                        <td className="py-2.5 px-3 text-slate-300">{row.reviewStatus}</td>
                        <td className="py-2.5 px-3 text-slate-300">{row.retries}</td>
                        <td className="py-2.5 px-3 text-purple-300">{row.durationMs}ms</td>
                        <td className="py-2.5 px-3 text-slate-300">{row.codeBytes} B</td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedRunIndex(row.run)}
                            className="px-2 py-1 text-[10px] font-semibold rounded bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 border border-cyan-500/30 cursor-pointer inline-flex items-center gap-1"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Logs</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Detailed Drill-Down per Run */}
              {selectedRunIndex !== 'summary' && (
                <div className="p-4 rounded-xl bg-[var(--app-input-bg)] border border-[var(--app-card-border)] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold text-cyan-400 flex items-center gap-2">
                      <Terminal className="w-4 h-4" />
                      Execution Trace: Run {selectedRunIndex} (Seed: {multiRunReport.runs.find((r: any) => r.runIndex === selectedRunIndex)?.seed})
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedRunIndex('summary')}
                      className="text-[11px] text-[var(--app-text-secondary)] hover:text-white"
                    >
                      Close Trace
                    </button>
                  </div>
                  
                  {/* Logs list for this run */}
                  <div className="p-3 rounded-lg bg-black/80 font-mono text-[11px] max-h-48 overflow-y-auto space-y-1 text-slate-300">
                    {multiRunReport.runs.find((r: any) => r.runIndex === selectedRunIndex)?.logs.map((line: string, i: number) => (
                      <div key={i} className="truncate">{line}</div>
                    )) || <div className="text-slate-500 italic">No logs recorded for this run.</div>}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </VividCard>

      {/* Main Jobs Table */}
      <VividCard
        title={lang === 'th' ? 'ทะเบียนงานอัตโนมัติของระบบอธิปไตย' : 'Automated Agent Job Registry'}
        subtitle={lang === 'th' ? 'ระบบตรวจตราและประมวลผลพื้นหลังพร้อมลงบันทึกหลักฐานใน Audit Ledger' : 'Sovereign headless background runners with sandbox isolation and cryptographic logging'}
        gradientAccent="sunset"
        headerAction={
          <div className="flex items-center gap-2">
            <button
              onClick={fetchJobs}
              type="button"
              aria-label="Refresh job registry"
              className="p-2 min-h-[44px] min-w-[44px] text-xs font-semibold rounded-xl border border-[var(--brand-border)] bg-[var(--app-card)] text-[var(--brand-muted-silver)] hover:text-[var(--brand-soft-white)] hover:border-[var(--brand-aurora-cyan)] transition-all cursor-pointer flex items-center justify-center"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={triggerAll}
              type="button"
              disabled={isExecutingAll || runningJobId !== null}
              aria-label="Trigger all automated jobs"
              className="flex items-center gap-2 px-4 py-2 min-h-[44px] text-xs font-bold text-white bg-gradient-to-r from-[var(--brand-aurora-coral)] to-[var(--brand-coral-bright)] rounded-xl shadow-md hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
            >
              {isExecutingAll ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{lang === 'th' ? 'กำลังรันทุกงาน...' : 'Executing Pipeline...'}</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>{lang === 'th' ? 'รันทุกงานทันที' : 'Trigger All Jobs'}</span>
                </>
              )}
            </button>
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--brand-border)] text-[var(--brand-muted-silver)] uppercase font-semibold">
                <th className="pb-3 pl-2">{lang === 'th' ? 'รหัสงานและชื่อ' : 'Job ID & Name'}</th>
                <th className="pb-3">{lang === 'th' ? 'รอบเวลา' : 'Cadence'}</th>
                <th className="pb-3">{lang === 'th' ? 'ประเภท Trigger' : 'Trigger'}</th>
                <th className="pb-3">{lang === 'th' ? 'สถานะจริง' : 'Status'}</th>
                <th className="pb-3">{lang === 'th' ? 'หลักฐานการรันล่าสุด' : 'Latest Execution Evidence'}</th>
                <th className="pb-3 text-right pr-2">{lang === 'th' ? 'สั่งรัน' : 'Action'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--brand-border)]">
              {jobs.map((job) => (
                <tr key={job.id} className="hover:bg-[var(--brand-cyan-surface)]/30 transition-colors">
                  <td className="py-3 pl-2 font-semibold text-[var(--brand-soft-white)]">
                    <div>{job.name}</div>
                    <div className="text-[10px] font-mono text-[var(--brand-muted-silver)]">{job.id} • {job.target}</div>
                  </td>
                  <td className="py-3 text-[var(--brand-muted-silver)] font-mono text-[11px]">{job.schedule}</td>
                  <td className="py-3 text-[var(--brand-soft-white)]">
                    <span className="px-2 py-0.5 rounded-md bg-[var(--app-card)] border border-[var(--brand-border)] text-[10px] font-mono">
                      {job.trigger}
                    </span>
                  </td>
                  <td className="py-3">
                    <StatusBadge status={job.status as any} />
                  </td>
                  <td className="py-3 text-[11px] text-[var(--brand-muted-silver)] max-w-xs">
                    {job.evidence ? (
                      <div>
                        <div className="text-[var(--brand-soft-white)] truncate">{job.evidence}</div>
                        <div className="text-[10px] font-mono text-[var(--brand-aurora-cyan)]">
                          {job.lastDurationMs}ms • {new Date(job.lastRun).toLocaleTimeString()}
                        </div>
                      </div>
                    ) : (
                      <span className="text-[var(--brand-muted-silver)] italic">{lang === 'th' ? 'ยังไม่ได้รันรอบนี้' : 'Pending initial run'}</span>
                    )}
                  </td>
                  <td className="py-3 text-right pr-2">
                    <button
                      onClick={() => triggerJob(job.id)}
                      type="button"
                      disabled={runningJobId === job.id || isExecutingAll}
                      aria-label={`Run ${job.name}`}
                      className="px-3 py-1.5 min-h-[44px] min-w-[44px] text-xs font-semibold rounded-lg bg-[var(--app-card)] hover:bg-[var(--brand-cyan-surface)] text-[var(--brand-aurora-cyan)] border border-[var(--brand-border)] hover:border-[var(--brand-aurora-cyan)] transition-all cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-1"
                    >
                      {runningJobId === job.id ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                      <span>{lang === 'th' ? 'รัน' : 'Run'}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </VividCard>
    </div>
  );
};
