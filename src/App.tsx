/**
 * ZYNTHEOR - VIVID INTELLIGENCE
 * 100% First-Party Sovereign AI Operating Platform
 */

import React, { useState, useEffect, useRef } from 'react';
import { useAuditIntegrity } from './hooks/useAuditIntegrity';
import { ModuleId, SystemStatusData, OrchestrationEvent } from './types';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { MobileNav } from './components/MobileNav';
import { useLanguage } from './context/LanguageContext';
import { useAuth } from './context/AuthContext';

// 15 Ecosystem Modules
import { CommandCenter } from './components/modules/CommandCenter';
import { ConversationalIntelligence } from './components/modules/ConversationalIntelligence';
import { IntelligenceCore } from './components/modules/IntelligenceCore';
import { DevStudio } from './components/modules/DevStudio';
import { ResearchLab } from './components/modules/ResearchLab';
import { AutomationCenter } from './components/modules/AutomationCenter';
import { KnowledgeHub } from './components/modules/KnowledgeHub';
import { ModelLaboratory } from './components/modules/ModelLaboratory';
import { ExperimentCenter } from './components/modules/ExperimentCenter';
import { ApiPlatform } from './components/modules/ApiPlatform';
import { Marketplace } from './components/modules/Marketplace';
import { SubscriptionBilling } from './components/modules/SubscriptionBilling';
import { AnalyticsBI } from './components/modules/AnalyticsBI';
import { GovernanceSecurity } from './components/modules/GovernanceSecurity';
import { UserSettings } from './components/modules/UserSettings';
import { AdminConsole } from './components/modules/AdminConsole';

import { Terminal, X, Play, ShieldCheck, ShieldAlert, CheckCircle2, Copy, Check, Download, Search, Volume2, VolumeX, RotateCcw, Trash2, WrapText, FileJson, Printer, Camera, History, CheckSquare } from 'lucide-react';

export default function App() {
  const { t, lang } = useLanguage();
  const { role, session } = useAuth();
  const [activeModule, setActiveModule] = useState<ModuleId>('command_center');
  const [statusData, setStatusData] = useState<SystemStatusData | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isQuickTaskOpen, setIsQuickTaskOpen] = useState(false);

  // Quick Modal Execution State
  const [quickGoal, setQuickGoal] = useState('Build In-Memory LRU Cache with TTL');
  const [isQuickRunning, setIsQuickRunning] = useState(false);
  const [quickLogs, setQuickLogs] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('zyntheor_quick_logs');
        return saved ? JSON.parse(saved) : [];
      } catch {
        return [];
      }
    }
    return [];
  });
  const [quickDone, setQuickDone] = useState(false);
  const [snapshots, setSnapshots] = useState<Array<{ id: string; timestamp: string; goal: string; logs: string[] }>>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('zyntheor_log_snapshots');
        return saved ? JSON.parse(saved) : [];
      } catch {
        return [];
      }
    }
    return [];
  });
  const [isSnapshotDrawerOpen, setIsSnapshotDrawerOpen] = useState(false);
  const [logTheme, setLogTheme] = useState<'emerald_dark' | 'high_contrast'>('emerald_dark');
  const [copiedLogs, setCopiedLogs] = useState(false);
  const [logTagFilter, setLogTagFilter] = useState<'ALL' | 'INIT' | 'TESTER' | 'DONE' | 'ERROR'>('ALL');
  const [logSearchQuery, setLogSearchQuery] = useState('');
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [ttsRate, setTtsRate] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('zyntheor_tts_rate');
      const parsed = saved ? parseFloat(saved) : 1.0;
      return Number.isFinite(parsed) && parsed >= 0.5 && parsed <= 2.0 ? parsed : 1.0;
    }
    return 1.0;
  });
  const [ttsPitch, setTtsPitch] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('zyntheor_tts_pitch');
      const parsed = saved ? parseFloat(saved) : 1.0;
      return Number.isFinite(parsed) && parsed >= 0.5 && parsed <= 2.0 ? parsed : 1.0;
    }
    return 1.0;
  });
  const [ttsVolume, setTtsVolume] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('zyntheor_tts_volume');
      const parsed = saved ? parseFloat(saved) : 1.0;
      return Number.isFinite(parsed) && parsed >= 0.1 && parsed <= 2.0 ? parsed : 1.0;
    }
    return 1.0;
  });
  const [logTextWrap, setLogTextWrap] = useState(true);
  const [logTimeMode, setLogTimeMode] = useState<'absolute' | 'relative'>('absolute');
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedLogIndices, setSelectedLogIndices] = useState<number[]>([]);
  const [showPerfMetrics, setShowPerfMetrics] = useState(false);
  const [verificationHash, setVerificationHash] = useState<string | null>(null);
  const { rollingHash, isTampered, setIsTampered } = useAuditIntegrity(quickLogs, verificationHash);
  const [isRestoringLedger, setIsRestoringLedger] = useState(false);
  const [toastAlert, setToastAlert] = useState<{
    id: number;
    title: string;
    message: string;
    severity: 'critical' | 'info';
  } | null>(null);
  const prevTamperedRef = useRef(false);
  const [totalExecMs, setTotalExecMs] = useState<number | null>(null);
  const execStartRef = useRef<number | null>(null);
  const [ttsVoices, setTtsVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [ttsVoiceUri, setTtsVoiceUri] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('zyntheor_tts_voice') || '';
    }
    return '';
  });
  const [logLatencyMs, setLogLatencyMs] = useState<number | null>(null);
  const lastLogTimeRef = useRef<number | null>(null);
  const lastSpokenIndexRef = useRef<number>(-1);
  const logsContainerRef = useRef<HTMLDivElement | null>(null);
  const logsEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) setTtsVoices(voices);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  useEffect(() => {
    if (isTampered && !prevTamperedRef.current) {
      setToastAlert({
        id: Date.now(),
        title: 'Security Alert: Session Integrity Tampered',
        message: 'quickLogs rolling SHA-256 hash deviated from the expected ledger state.',
        severity: 'critical',
      });
    }
    prevTamperedRef.current = isTampered;
  }, [isTampered]);

  const handleRestoreFromLedger = async () => {
    setIsRestoringLedger(true);
    try {
      const res = await fetch('/api/audit?limit=50');
      const data = await res.json();
      if (data.success && Array.isArray(data.records)) {
        const restoredLogs = data.records.map(
          (r: { timestamp: string; role: string; action: string; entry_hash: string }) =>
            `[AUDIT] ${new Date(r.timestamp).toLocaleTimeString()} [${r.role}] ${r.action} (${r.entry_hash.slice(0, 8)})`
        );
        setQuickLogs(restoredLogs);
        setIsTampered(false);
        setToastAlert({
          id: Date.now(),
          title: 'Ledger Restored',
          message: `Restored ${restoredLogs.length} verified entries from persistent AuditLedger.`,
          severity: 'info',
        });
      }
    } catch (err) {
      console.error('Failed to restore from AuditLedger:', err);
    } finally {
      setIsRestoringLedger(false);
    }
  };

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    if (quickLogs.length > 0) {
      const now = performance.now();
      if (lastLogTimeRef.current !== null) {
        setLogLatencyMs(Math.round(now - lastLogTimeRef.current));
      }
      lastLogTimeRef.current = now;

      const latestIdx = quickLogs.length - 1;
      if (ttsEnabled && latestIdx > lastSpokenIndexRef.current && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const latest = quickLogs[latestIdx];
        const utterance = new SpeechSynthesisUtterance(latest.replace(/^\[[A-Z0-9_]+\]\s*/, ''));
        utterance.rate = ttsRate;
        utterance.pitch = ttsPitch;
        utterance.volume = Math.min(1, Math.max(0, ttsVolume));
        if (ttsVoiceUri) {
          const matched = ttsVoices.find((v) => v.voiceURI === ttsVoiceUri);
          if (matched) utterance.voice = matched;
        }
        window.speechSynthesis.speak(utterance);
        lastSpokenIndexRef.current = latestIdx;
      }
    } else {
      lastLogTimeRef.current = null;
      lastSpokenIndexRef.current = -1;
      setLogLatencyMs(null);
    }
  }, [quickLogs, ttsEnabled, ttsRate, ttsPitch, ttsVolume]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('zyntheor_quick_logs', JSON.stringify(quickLogs));
          localStorage.setItem(
            `zyntheor_session_${session.userId}`,
            JSON.stringify({
              quickLogs,
              logTagFilter,
              ttsSettings: { ttsRate, ttsPitch, ttsVolume, ttsVoiceUri }
            })
          );
        } catch {
          // ignore storage quota errors
        }
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [quickLogs, logTagFilter, ttsRate, ttsPitch, ttsVolume, ttsVoiceUri, session.userId]);



  useEffect(() => {
    if (!quickDone || quickLogs.length === 0) return;
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const buf = new TextEncoder().encode(quickLogs.join('\n'));
      crypto.subtle.digest('SHA-256', buf).then((digest) => {
        const hex = Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        setVerificationHash(hex);
      });
    }
    if (execStartRef.current !== null) {
      setTotalExecMs(Math.round(performance.now() - execStartRef.current));
    }
  }, [quickDone, quickLogs]);

  const handleCopyLogs = async () => {
    if (quickLogs.length === 0) return;
    try {
      await navigator.clipboard.writeText(quickLogs.join('\n'));
      setCopiedLogs(true);
      setTimeout(() => setCopiedLogs(false), 2000);
    } catch (err) {
      console.error('Failed to copy logs:', err);
    }
  };

  const handleDownloadLogs = () => {
    if (quickLogs.length === 0) return;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const content = [
      `# ZYNTHEOR Sovereign Agent Execution Trace`,
      `# Exported: ${new Date().toISOString()}`,
      `# Entries: ${quickLogs.length}`,
      ``,
      ...quickLogs
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zyntheor-agent-logs-${timestamp}.log`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportLogsJson = () => {
    if (quickLogs.length === 0) return;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const payload = {
      schema: 'ZYNTHEOR_AGENT_SESSION_LOG_V1',
      exportedAt: new Date().toISOString(),
      goal: quickGoal,
      totalEntries: quickLogs.length,
      logs: quickLogs.map((entry, idx) => {
        const m = entry.match(/^\[([A-Z0-9_]+)\]\s*(.*)$/);
        return {
          line: idx + 1,
          tag: m ? m[1] : 'INFO',
          message: m ? m[2] : entry
        };
      })
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zyntheor-agent-session-${timestamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportLogsPdf = () => {
    if (quickLogs.length === 0) return;
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(`
        <html>
          <head>
            <title>ZYNTHEOR Agent Audit Trail</title>
            <style>
              body { font-family: monospace; padding: 24px; color: #111; }
              h1 { font-size: 16px; margin-bottom: 4px; }
              .meta { font-size: 11px; color: #555; margin-bottom: 16px; }
              .line { font-size: 11px; padding: 4px 0; border-bottom: 1px solid #eee; white-space: pre-wrap; }
            </style>
          </head>
          <body>
            <h1>ZYNTHEOR — Sovereign Agent Execution Audit Trail</h1>
            <div class="meta">Goal: ${quickGoal}<br/>Exported: ${new Date().toISOString()} | Entries: ${quickLogs.length}</div>
            ${quickLogs.map((l, i) => `<div class="line">${i + 1}. ${l.replace(/</g, '&lt;')}</div>`).join('')}
          </body>
        </html>
      `);
      doc.close();
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    }
    setTimeout(() => document.body.removeChild(iframe), 1000);
  };

  const handleTakeSnapshot = () => {
    if (quickLogs.length === 0) return;
    const snap = {
      id: `snap-${Date.now()}`,
      timestamp: new Date().toISOString(),
      goal: quickGoal,
      logs: [...quickLogs]
    };
    const updated = [snap, ...snapshots].slice(0, 20);
    setSnapshots(updated);
    try {
      localStorage.setItem('zyntheor_log_snapshots', JSON.stringify(updated));
    } catch {
      // ignore storage quota errors
    }
  };

  const fetchStatus = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/system/status');
      const data = await res.json();
      if (data.success) {
        setStatusData(data);
      }
    } catch (err) {
      console.warn('Status endpoint temporarily unavailable:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleRunQuickAgent = async () => {
    if (!quickGoal || isQuickRunning) return;
    setIsQuickRunning(true);
    setQuickDone(false);
    setVerificationHash(null);
    setTotalExecMs(null);
    execStartRef.current = performance.now();
    setQuickLogs([`[INIT] Initiating Sovereign Multi-Agent for: "${quickGoal}"`]);

    try {
      const response = await fetch('/api/agent/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal: quickGoal })
      });

      if (!response.body) throw new Error('Stream unavailable');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const ev: OrchestrationEvent = JSON.parse(line);
            if (ev.type === 'step') {
              setQuickLogs((prev) => [...prev, `[${ev.role}] ${ev.message}`]);
            } else if (ev.type === 'test') {
              setQuickLogs((prev) => [
                ...prev,
                `[TESTER] exitCode: ${ev.data?.exitCode} | ${ev.message}`
              ]);
            } else if (ev.type === 'done') {
              setQuickLogs((prev) => [...prev, `[DONE] ${ev.message}`]);
              setQuickDone(true);
            }
          } catch (e) {
            // ignore JSON parse
          }
        }
      }
      fetchStatus();
    } catch (err: any) {
      setQuickLogs((prev) => [...prev, `[ERROR] ${err.message}`]);
    } finally {
      setIsQuickRunning(false);
    }
  };

  const renderActiveModule = () => {
    switch (activeModule) {
      case 'command_center':
        return (
          <CommandCenter
            statusData={statusData}
            onNavigate={setActiveModule}
            onOpenQuickTask={() => setIsQuickTaskOpen(true)}
          />
        );
      case 'conversational_intelligence':
        return <ConversationalIntelligence />;
      case 'intelligence_core':
        return <IntelligenceCore statusData={statusData} />;
      case 'dev_studio':
        return role === 'Developer' || role === 'Administrator' ? (
          <DevStudio />
        ) : (
          <div className="p-6 rounded-2xl bg-rose-950/30 border border-rose-500/40 text-rose-200 text-xs font-mono">
            [RBAC_DENIED] DevStudio requires Developer or Administrator role (current: {role}).
          </div>
        );
      case 'research_lab':
        return <ResearchLab />;
      case 'automation_center':
        return <AutomationCenter />;
      case 'knowledge_hub':
        return <KnowledgeHub />;
      case 'model_laboratory':
        return <ModelLaboratory />;
      case 'experiment_center':
        return <ExperimentCenter />;
      case 'api_platform':
        return <ApiPlatform />;
      case 'marketplace':
        return <Marketplace />;
      case 'subscription_billing':
        return <SubscriptionBilling statusData={statusData} onRefresh={fetchStatus} />;
      case 'analytics_bi':
        return <AnalyticsBI statusData={statusData} />;
      case 'governance_security':
        return <GovernanceSecurity />;
      case 'user_settings':
        return <UserSettings />;
      case 'admin_console':
        return role === 'Administrator' ? (
          <AdminConsole />
        ) : (
          <div className="p-6 rounded-2xl bg-rose-950/30 border border-rose-500/40 text-rose-200 text-xs font-mono">
            [RBAC_DENIED] AdminConsole requires Administrator role (current: {role}).
          </div>
        );
      default:
        return <CommandCenter statusData={statusData} onNavigate={setActiveModule} onOpenQuickTask={() => setIsQuickTaskOpen(true)} />;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--app-bg)] text-[var(--app-text-primary)] flex transition-colors duration-200">
      {/* Sidebar for Desktop & Mobile Drawer */}
      <Sidebar
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      {/* Main Viewport */}
      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        <Header
          activeModule={activeModule}
          statusData={statusData}
          onToggleMobile={() => setIsMobileOpen(true)}
          onOpenQuickTask={() => setIsQuickTaskOpen(true)}
          onRefreshStatus={fetchStatus}
          isRefreshing={isRefreshing}
        />

        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto pb-24 lg:pb-12">
          {renderActiveModule()}
        </main>

        {/* Mobile Bottom Navigation */}
        <MobileNav
          activeModule={activeModule}
          onSelectModule={setActiveModule}
          onOpenMore={() => setIsMobileOpen(true)}
        />
      </div>

      {/* Quick Agent Launch Modal */}
      {isQuickTaskOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div 
            className="rounded-3xl w-full max-w-xl border shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-colors"
            style={{
              backgroundColor: 'var(--app-card)',
              borderColor: 'var(--app-card-border)',
              color: 'var(--app-text-primary)'
            }}
          >
            <div 
              className="px-6 py-4 flex items-center justify-between"
              style={{
                borderBottom: '1px solid var(--app-card-border)',
                backgroundColor: 'var(--app-surface)'
              }}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg vivid-gradient-brand flex items-center justify-center text-white font-bold shrink-0 shadow-sm">
                  <Terminal className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm tracking-tight" style={{ color: 'var(--app-text-primary)' }}>
                    {lang === 'th' ? 'สั่งการประมวลผล Native Intelligence' : 'Dispatch Native Intelligence Engine'}
                  </h3>
                  <p className="text-[11px]" style={{ color: 'var(--app-text-secondary)' }}>
                    {lang === 'th' ? 'โมเดล 33.7M พร้อมการคิดแบบลูกโซ่และการทำงานใน Sandbox' : '33.7M Neural Reasoning & Sandboxed Tool Synthesis'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsQuickTaskOpen(false)}
                className="p-1.5 rounded-lg transition-colors cursor-pointer"
                style={{ color: 'var(--app-text-secondary)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--app-text-secondary)' }}>
                  {lang === 'th' ? 'เป้าหมายงาน หรือคำถามเพื่อการวิเคราะห์' : 'Task Specification & Problem Goal'}
                </label>
                <input
                  type="text"
                  value={quickGoal}
                  onChange={(e) => setQuickGoal(e.target.value)}
                  placeholder={lang === 'th' ? 'เช่น สร้าง In-Memory LRU Cache พร้อม TTL' : 'E.g. Build In-Memory LRU Cache with TTL and assertion tests'}
                  className="w-full px-4 py-2.5 text-xs rounded-xl font-medium focus:outline-none transition-colors"
                  style={{
                    backgroundColor: 'var(--app-input-bg)',
                    borderColor: 'var(--app-card-border)',
                    borderWidth: '1px',
                    color: 'var(--app-text-primary)'
                  }}
                />
              </div>

              {/* Progress Log Area */}
              <div
                className={`rounded-xl font-mono text-xs border transition-colors overflow-hidden ${
                  logTheme === 'high_contrast'
                    ? 'bg-black text-white border-white/60'
                    : 'bg-[#071B18] text-[#A7BDB2] border-[#24483D]'
                }`}
              >
                <div
                  className={`px-3.5 py-2 flex items-center justify-between border-b ${
                    logTheme === 'high_contrast'
                      ? 'bg-zinc-950 border-white/30'
                      : 'bg-[#0D211E] border-[#24483D]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider ${
                        logTheme === 'high_contrast' ? 'text-white' : 'text-[#10B981]'
                      }`}
                    >
                      {lang === 'th' ? 'บันทึกการทำงาน (Terminal)' : 'Execution Trace'}
                    </span>
                    {logLatencyMs !== null && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#102B25] text-[#FFB454] border border-[#24483D]">
                        {logLatencyMs} ms
                      </span>
                    )}
                    <span
                      className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono border ${
                        isTampered
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                          : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                      }`}
                      title={`Session Integrity (${isTampered ? 'TAMPERED' : 'INTACT'}) · SHA-256: ${rollingHash || 'empty'}`}
                    >
                      {isTampered ? <ShieldAlert className="w-3 h-3" /> : <ShieldCheck className="w-3 h-3" />}
                      {isTampered ? 'TAMPERED' : rollingHash ? `${rollingHash.slice(0, 8)}` : 'INTACT'}
                    </span>
                    {isTampered && (
                      <button
                        type="button"
                        onClick={handleRestoreFromLedger}
                        disabled={isRestoringLedger}
                        className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500 text-white hover:bg-rose-600 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <RotateCcw className={`w-3 h-3 ${isRestoringLedger ? 'animate-spin' : ''}`} />
                        {isRestoringLedger ? 'Restoring...' : 'Restore from Last Valid Ledger'}
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {quickLogs.some((l) => l.includes('[ERROR]')) && !isQuickRunning && (
                      <button
                        type="button"
                        onClick={handleRunQuickAgent}
                        title={lang === 'th' ? 'ลองใหม่อัตโนมัติ' : 'Retry failed run'}
                        className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Retry
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowPerfMetrics((prev) => !prev)}
                      title="Toggle Performance Metrics"
                      className={`px-2 py-1 rounded-md text-[10px] font-mono font-bold transition-colors cursor-pointer border ${
                        showPerfMetrics
                          ? 'bg-[#10B981]/20 text-[#10B981] border-[#10B981]/50'
                          : logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[#102B25] text-[#F0F7F3] border-[#24483D] hover:border-[#10B981]'
                      }`}
                    >
                      Metrics
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBulkMode((prev) => !prev);
                        setSelectedLogIndices([]);
                      }}
                      title={lang === 'th' ? 'โหมดเลือกหลายรายการ' : 'Bulk Tagging Mode'}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer border ${
                        bulkMode
                          ? 'bg-[#10B981]/20 text-[#10B981] border-[#10B981]/50'
                          : logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[#102B25] text-[#F0F7F3] border-[#24483D] hover:border-[#10B981]'
                      }`}
                    >
                      <CheckSquare className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogTimeMode((prev) => (prev === 'absolute' ? 'relative' : 'absolute'))}
                      title="Toggle Relative / Absolute Timestamp"
                      className={`px-2 py-1 rounded-md text-[10px] font-mono font-bold transition-colors cursor-pointer border ${
                        logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[#102B25] text-[#F0F7F3] border-[#24483D] hover:border-[#10B981]'
                      }`}
                    >
                      {logTimeMode === 'absolute' ? 'ABS' : 'REL'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogTextWrap((prev) => !prev)}
                      title={logTextWrap ? 'Switch to no-wrap' : 'Switch to text wrap'}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer border ${
                        logTextWrap
                          ? 'bg-[#10B981]/20 text-[#10B981] border-[#10B981]/50'
                          : logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[#102B25] text-[#F0F7F3] border-[#24483D] hover:border-[#10B981]'
                      }`}
                    >
                      <WrapText className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setTtsEnabled((prev) => !prev)}
                      title={ttsEnabled ? 'Disable TTS' : 'Enable Text-to-Speech'}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer border ${
                        ttsEnabled
                          ? 'bg-[#10B981]/20 text-[#10B981] border-[#10B981]/50'
                          : logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[#102B25] text-[#F0F7F3] border-[#24483D] hover:border-[#10B981]'
                      }`}
                    >
                      {ttsEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickLogs([])}
                      disabled={quickLogs.length === 0}
                      title={lang === 'th' ? 'ล้างบันทึกทั้งหมด' : 'Clear all logs'}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer border disabled:opacity-40 disabled:cursor-not-allowed ${
                        logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[#102B25] text-[#F0F7F3] border-[#24483D] hover:border-rose-400 hover:text-rose-300'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleTakeSnapshot}
                      disabled={quickLogs.length === 0}
                      title={lang === 'th' ? 'บันทึก Snapshot' : 'Take Snapshot'}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer border disabled:opacity-40 disabled:cursor-not-allowed ${
                        logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[#102B25] text-[#F0F7F3] border-[#24483D] hover:border-[#10B981]'
                      }`}
                    >
                      <Camera className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsSnapshotDrawerOpen(true)}
                      title={lang === 'th' ? 'เปรียบเทียบ Snapshots' : 'Compare Snapshots'}
                      className={`flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer border ${
                        logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[#102B25] text-[#F0F7F3] border-[#24483D] hover:border-[#10B981]'
                      }`}
                    >
                      <History className="w-3 h-3" />
                      {snapshots.length}
                    </button>
                    <button
                      type="button"
                      onClick={handleExportLogsJson}
                      disabled={quickLogs.length === 0}
                      title={lang === 'th' ? 'ส่งออก JSON' : 'Export structured JSON'}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer border disabled:opacity-40 disabled:cursor-not-allowed ${
                        logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[#102B25] text-[#F0F7F3] border-[#24483D] hover:border-[#10B981]'
                      }`}
                    >
                      <FileJson className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleExportLogsPdf}
                      disabled={quickLogs.length === 0}
                      title={lang === 'th' ? 'ส่งออก PDF' : 'Export formatted PDF'}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer border disabled:opacity-40 disabled:cursor-not-allowed ${
                        logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[#102B25] text-[#F0F7F3] border-[#24483D] hover:border-[#10B981]'
                      }`}
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadLogs}
                      disabled={quickLogs.length === 0}
                      title={lang === 'th' ? 'ดาวน์โหลดไฟล์ .log' : 'Download .log file'}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer border disabled:opacity-40 disabled:cursor-not-allowed ${
                        logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[#102B25] text-[#F0F7F3] border-[#24483D] hover:border-[#10B981]'
                      }`}
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyLogs}
                      disabled={quickLogs.length === 0}
                      title={lang === 'th' ? 'คัดลอกบันทึกทั้งหมด' : 'Copy all logs'}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer border disabled:opacity-40 disabled:cursor-not-allowed ${
                        logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[#102B25] text-[#F0F7F3] border-[#24483D] hover:border-[#10B981]'
                      }`}
                    >
                      {copiedLogs ? (
                        <Check className="w-3.5 h-3.5 text-[#10B981]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLogTheme((prev) => (prev === 'emerald_dark' ? 'high_contrast' : 'emerald_dark'))
                      }
                      className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer border ${
                        logTheme === 'high_contrast'
                          ? 'bg-white text-black border-white hover:bg-zinc-200'
                          : 'bg-[#102B25] text-[#F0F7F3] border-[#24483D] hover:border-[#10B981]'
                      }`}
                    >
                      {logTheme === 'emerald_dark' ? 'Emerald Dark' : 'High Contrast'}
                    </button>
                  </div>
                </div>
                <div
                  className={`px-3.5 py-2 flex flex-wrap items-center gap-2 border-b ${
                    logTheme === 'high_contrast'
                      ? 'bg-zinc-950 border-white/20'
                      : 'bg-[#0A1B18] border-[#24483D]'
                  }`}
                >
                  <div className="relative flex-1 min-w-[160px]">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#A7BDB2]" />
                    <input
                      type="text"
                      value={logSearchQuery}
                      onChange={(e) => setLogSearchQuery(e.target.value)}
                      placeholder={lang === 'th' ? 'ค้นหาในบันทึก...' : 'Filter logs by text...'}
                      className={`w-full pl-8 pr-2.5 py-1 rounded-md text-[11px] focus:outline-none border ${
                        logTheme === 'high_contrast'
                          ? 'bg-black text-white border-white/30 placeholder:text-zinc-500'
                          : 'bg-[#071B18] text-[#F0F7F3] border-[#24483D] placeholder:text-[#A7BDB2]/60'
                      }`}
                    />
                  </div>
                  <select
                    value={logTagFilter}
                    onChange={(e) =>
                      setLogTagFilter(e.target.value as 'ALL' | 'INIT' | 'TESTER' | 'DONE' | 'ERROR')
                    }
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold focus:outline-none border cursor-pointer ${
                      logTheme === 'high_contrast'
                        ? 'bg-black text-white border-white/30'
                        : 'bg-[#071B18] text-[#F0F7F3] border-[#24483D]'
                    }`}
                  >
                    <option value="ALL">All Tags</option>
                    <option value="INIT">[INIT]</option>
                    <option value="TESTER">[TESTER]</option>
                    <option value="DONE">[DONE]</option>
                    <option value="ERROR">[ERROR]</option>
                  </select>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#A7BDB2]">
                    <span>Rate {ttsRate.toFixed(1)}x</span>
                    <input
                      type="range"
                      min="0.5"
                      max="2.0"
                      step="0.1"
                      value={ttsRate}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setTtsRate(val);
                        localStorage.setItem('zyntheor_tts_rate', String(val));
                      }}
                      className="w-14 accent-[#10B981] cursor-pointer"
                      title="TTS Speech Rate"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#A7BDB2]">
                    <span>Pitch {ttsPitch.toFixed(1)}x</span>
                    <input
                      type="range"
                      min="0.5"
                      max="2.0"
                      step="0.1"
                      value={ttsPitch}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setTtsPitch(val);
                        localStorage.setItem('zyntheor_tts_pitch', String(val));
                      }}
                      className="w-14 accent-[#F59E0B] cursor-pointer"
                      title="TTS Pitch"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#A7BDB2]">
                    <span>Vol {ttsVolume.toFixed(1)}x</span>
                    <input
                      type="range"
                      min="0.1"
                      max="2.0"
                      step="0.1"
                      value={ttsVolume}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setTtsVolume(val);
                        localStorage.setItem('zyntheor_tts_volume', String(val));
                      }}
                      className="w-14 accent-[#10B981] cursor-pointer"
                      title="TTS Volume Gain"
                    />
                  </div>
                  {ttsVoices.length > 0 && (
                    <select
                      value={ttsVoiceUri}
                      onChange={(e) => {
                        setTtsVoiceUri(e.target.value);
                        localStorage.setItem('zyntheor_tts_voice', e.target.value);
                      }}
                      className="max-w-[140px] px-2 py-1 rounded-md text-[10px] font-mono bg-[#071B18] text-[#F0F7F3] border border-[#24483D] cursor-pointer"
                      title="Select TTS Voice"
                    >
                      <option value="">Default Voice</option>
                      {ttsVoices.map((v) => (
                        <option key={v.voiceURI} value={v.voiceURI}>
                          {v.name} ({v.lang})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                {bulkMode && selectedLogIndices.length > 0 && (
                  <div className="px-3.5 py-1.5 flex items-center gap-2 bg-[#102B25] border-b border-[#24483D] text-[10px] font-mono">
                    <span className="text-[#10B981] font-bold">{selectedLogIndices.length} selected</span>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickLogs((prev) => prev.filter((_, i) => !selectedLogIndices.includes(i)));
                        setSelectedLogIndices([]);
                      }}
                      className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 cursor-pointer"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const subset = quickLogs.filter((_, i) => selectedLogIndices.includes(i)).join('\n');
                        const blob = new Blob([subset], { type: 'text/plain;charset=utf-8' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `zyntheor-selected-logs-${Date.now()}.log`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="px-2 py-0.5 rounded bg-[#071B18] text-[#F0F7F3] border border-[#24483D] cursor-pointer"
                    >
                      Export Selected
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickLogs((prev) =>
                          prev.map((l, i) => (selectedLogIndices.includes(i) && !l.startsWith('[AUDIT]') ? `[AUDIT] ${l}` : l))
                        );
                        setSelectedLogIndices([]);
                      }}
                      className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 cursor-pointer"
                    >
                      Categorize [AUDIT]
                    </button>
                  </div>
                )}
                {showPerfMetrics && (
                  <div className="px-3.5 py-1.5 flex items-center gap-4 bg-[#0D211E] border-b border-[#24483D] text-[10px] font-mono text-[#A7BDB2]">
                    <span>
                      Total Execution: <strong className="text-[#F0F7F3]">{totalExecMs !== null ? `${totalExecMs} ms` : 'Running / N/A'}</strong>
                    </span>
                    <span>
                      Throughput:{' '}
                      <strong className="text-[#10B981]">
                        {totalExecMs && totalExecMs > 0
                          ? `${((quickLogs.length / totalExecMs) * 1000).toFixed(2)} steps/s`
                          : 'N/A'}
                      </strong>
                    </span>
                  </div>
                )}
                {/* Summary Dashboard Header */}
                <div
                  className={`px-3.5 py-1.5 flex items-center gap-3 text-[10px] font-mono border-b ${
                    logTheme === 'high_contrast'
                      ? 'bg-zinc-950 border-white/20 text-white'
                      : 'bg-[#071B18] border-[#24483D] text-[#A7BDB2]'
                  }`}
                >
                  <span className="text-rose-400 font-bold">
                    ERROR: {quickLogs.filter((l) => l.includes('[ERROR]')).length}
                  </span>
                  <span className="text-amber-400 font-bold">
                    TESTER: {quickLogs.filter((l) => l.includes('[TESTER]')).length}
                  </span>
                  <span className="text-emerald-400 font-bold">
                    DONE: {quickLogs.filter((l) => l.includes('[DONE]')).length}
                  </span>
                  {quickLogs.length > 0 && (() => {
                    let score = 0;
                    const points = quickLogs.map((l, i) => {
                      if (/\[ERROR\]|fail|error|blocked/i.test(l)) score -= 1;
                      else if (/\[DONE\]|success|verified|exitCode:\s*0|passed/i.test(l)) score += 1;
                      const x = quickLogs.length === 1 ? 50 : (i / (quickLogs.length - 1)) * 100;
                      const y = Math.max(2, Math.min(18, 10 - score * 2));
                      return `${x.toFixed(1)},${y.toFixed(1)}`;
                    });
                    return (
                      <div className="flex items-center gap-1.5 ml-2" title="Session Sentiment Trend">
                        <span className="opacity-70">Trend</span>
                        <svg width="64" height="20" viewBox="0 0 100 20" className="overflow-visible">
                          <polyline
                            fill="none"
                            stroke="#10B981"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={points.join(' ')}
                          />
                        </svg>
                      </div>
                    );
                  })()}
                  <span className="ml-auto opacity-60 hidden sm:inline">
                    Ctrl+Home/End · Ctrl+C
                  </span>
                </div>
                <div
                  ref={logsContainerRef}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.ctrlKey && e.key === 'Home') {
                      e.preventDefault();
                      logsContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    } else if (e.ctrlKey && e.key === 'End') {
                      e.preventDefault();
                      if (logsContainerRef.current) {
                        logsContainerRef.current.scrollTo({
                          top: logsContainerRef.current.scrollHeight,
                          behavior: 'smooth'
                        });
                      }
                    } else if (e.ctrlKey && e.key.toLowerCase() === 'c') {
                      const selection = window.getSelection()?.toString();
                      if (!selection) {
                        e.preventDefault();
                        handleCopyLogs();
                      }
                    }
                  }}
                  className="p-4 max-h-56 overflow-y-auto space-y-1.5 focus:outline-none focus:ring-1 focus:ring-[#10B981]/40"
                >
                  {quickLogs.length === 0 ? (
                    <span className={logTheme === 'high_contrast' ? 'text-zinc-300 italic' : 'text-[#A7BDB2]/70 italic'}>
                      {lang === 'th' 
                        ? 'กด "สั่งการประมวลผล" เพื่อเริ่มการประมวลผลและดูเส้นทางการคิด' 
                        : 'Click "Dispatch Engine" to stream real native execution trace.'}
                    </span>
                  ) : (
                    quickLogs
                      .filter((log) => {
                        const matchTag = logTagFilter === 'ALL' || log.startsWith(`[${logTagFilter}]`);
                        const matchText =
                          !logSearchQuery.trim() ||
                          log.toLowerCase().includes(logSearchQuery.toLowerCase());
                        return matchTag && matchText;
                      })
                      .map((log, idx) => {
                      const now = new Date();
                      const ts =
                        logTimeMode === 'relative'
                          ? `+${(idx * 0.25).toFixed(2)}s`
                          : `${String(now.getHours()).padStart(2, '0')}:${String(
                              now.getMinutes()
                            ).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}:${String(
                              now.getMilliseconds()
                            ).padStart(3, '0')}`;
                      const match = log.match(/^\[([A-Z0-9_]+)\]\s*(.*)$/);
                      const tag = match ? match[1] : null;
                      const message = match ? match[2] : log;

                      const badgeClass =
                        tag === 'ERROR'
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                          : tag === 'DONE'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : tag === 'TESTER'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : tag === 'INIT'
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                          : 'bg-[#102B25] text-[#A7BDB2] border-[#24483D]';

                      const isNegative = /\[ERROR\]|fail|error|blocked/i.test(log);
                      const isPositive = /\[DONE\]|success|verified|exitCode:\s*0|passed/i.test(log);
                      const sentimentDotClass = isNegative
                        ? 'bg-rose-400'
                        : isPositive
                        ? 'bg-emerald-400'
                        : 'bg-amber-400';

                      return (
                        <div
                          key={idx}
                          className={`text-[11px] leading-relaxed flex items-start gap-2 ${
                            logTheme === 'high_contrast' ? 'text-white' : 'text-[#F0F7F3]'
                          }`}
                        >
                          {bulkMode && (
                            <input
                              type="checkbox"
                              checked={selectedLogIndices.includes(idx)}
                              onChange={(e) => {
                                setSelectedLogIndices((prev) =>
                                  e.target.checked ? [...prev, idx] : prev.filter((i) => i !== idx)
                                );
                              }}
                              className="mt-1 accent-[#10B981] cursor-pointer shrink-0"
                            />
                          )}
                          <span
                            className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${sentimentDotClass}`}
                            title={isNegative ? 'Alert' : isPositive ? 'Positive' : 'Neutral'}
                          />
                          <span className="text-[10px] text-[#A7BDB2]/50 shrink-0 select-none w-5 text-right">
                            {idx + 1}
                          </span>
                          <span className="text-[10px] text-[#A7BDB2]/70 shrink-0 select-none">
                            {ts}
                          </span>
                          {tag && (
                            <span
                              className={`px-1.5 py-0.2 rounded text-[10px] font-bold border shrink-0 ${badgeClass}`}
                            >
                              {tag}
                            </span>
                          )}
                          <span className={logTextWrap ? 'break-words whitespace-pre-wrap' : 'whitespace-nowrap'}>
                            {message}
                          </span>
                        </div>
                      );
                    })
                  )}
                  <div ref={logsEndRef} />
                </div>
              </div>

              {quickDone && (
                <div 
                  className="flex flex-col gap-1 p-3 rounded-xl text-xs font-semibold"
                  style={{
                    backgroundColor: 'rgba(16, 185, 129, 0.12)',
                    color: 'var(--status-verified)',
                    border: '1px solid rgba(16, 185, 129, 0.3)'
                  }}
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>
                      {lang === 'th'
                        ? 'การทำงานเสร็จสิ้น (exitCode 0) บันทึก SHA-256 ลง Audit Ledger สำเร็จ'
                        : 'Execution verified with exitCode 0 in /workspace. SHA-256 logged.'}
                    </span>
                  </div>
                  {verificationHash && (
                    <div className="text-[10px] font-mono text-[#A7BDB2] truncate">
                      Verification Hash (SHA-256): {verificationHash}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div 
              className="px-6 py-3 flex items-center justify-end gap-2"
              style={{
                borderTop: '1px solid var(--app-card-border)',
                backgroundColor: 'var(--app-surface)'
              }}
            >
              <button
                onClick={() => setIsQuickTaskOpen(false)}
                className="px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
                style={{ color: 'var(--app-text-secondary)' }}
              >
                {lang === 'th' ? 'ปิด' : 'Close'}
              </button>
              <button
                onClick={handleRunQuickAgent}
                disabled={isQuickRunning}
                className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white vivid-gradient-brand rounded-xl shadow-md hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                {isQuickRunning 
                  ? (lang === 'th' ? 'กำลังประมวลผล...' : 'Dispatching Engine...') 
                  : (lang === 'th' ? 'สั่งการประมวลผล' : 'Dispatch Engine')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Snapshot Comparison Sidebar Overlay */}
      {isSnapshotDrawerOpen && (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-[#0D211E] border-l border-[#24483D] h-full flex flex-col shadow-2xl">
            <div className="px-5 py-4 flex items-center justify-between border-b border-[#24483D] bg-[#102B25]">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#10B981]" />
                <h3 className="text-sm font-bold text-[#F0F7F3]">
                  Execution Snapshots ({snapshots.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsSnapshotDrawerOpen(false)}
                className="p-1 rounded-lg text-[#A7BDB2] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex-1 overflow-y-auto space-y-3">
              {snapshots.length === 0 ? (
                <div className="text-xs text-[#A7BDB2] italic">
                  No snapshots saved yet. Click the camera icon in the log header to save a snapshot.
                </div>
              ) : (
                snapshots.map((snap) => (
                  <div
                    key={snap.id}
                    className="p-3 rounded-xl bg-[#071B18] border border-[#24483D] space-y-2"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[#10B981] font-bold">{snap.logs.length} entries</span>
                      <span className="text-[#A7BDB2]">{new Date(snap.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <div className="text-xs font-semibold text-[#F0F7F3] truncate">{snap.goal}</div>
                    <div className="max-h-32 overflow-y-auto bg-[#0A1B18] p-2 rounded-lg border border-[#24483D] font-mono text-[10px] text-[#A7BDB2] space-y-1">
                      {snap.logs.map((l, i) => (
                        <div key={i} className="truncate">
                          {i + 1}. {l}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {toastAlert && (
        <div
          role="alert"
          className={`fixed bottom-5 right-5 z-[100] max-w-sm rounded-2xl border p-4 shadow-2xl backdrop-blur-md transition-all ${
            toastAlert.severity === 'critical'
              ? 'bg-rose-950/95 border-rose-500/60 text-rose-100'
              : 'bg-[#0D211E]/95 border-[#10B981]/50 text-[#F0F7F3]'
          }`}
        >
          <div className="flex items-start gap-3">
            {toastAlert.severity === 'critical' ? (
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold">{toastAlert.title}</div>
              <div className="text-[11px] opacity-85 mt-0.5 leading-relaxed">{toastAlert.message}</div>
            </div>
            <button
              type="button"
              onClick={() => setToastAlert(null)}
              className="text-xs opacity-70 hover:opacity-100 px-1.5 py-0.5 rounded cursor-pointer"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
