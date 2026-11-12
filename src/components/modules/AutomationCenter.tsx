import React, { useState, useEffect } from 'react';
import { VividCard } from '../ui/VividCard';
import { MetricCard } from '../ui/MetricCard';
import { StatusBadge } from '../ui/StatusBadge';
import { Zap, Play, Clock, CheckCircle2, ShieldCheck, RefreshCw, Terminal, Check } from 'lucide-react';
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
