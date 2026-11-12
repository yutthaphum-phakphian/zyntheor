/**
 * ZYNTHEOR - VIVID INTELLIGENCE
 * 100% First-Party Sovereign AI Operating Platform
 */

import React, { useState, useEffect, useRef } from 'react';
import { ModuleId, SystemStatusData, OrchestrationEvent } from './types';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { MobileNav } from './components/MobileNav';
import { useLanguage } from './context/LanguageContext';
import { useAuth } from './context/AuthContext';
import { useAuditIntegrity } from './hooks/useAuditIntegrity';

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
import { ExecutionTimelineScrubber } from './components/ExecutionTimelineScrubber';
import { ExecutionInsights, analyzeLogSentiment } from './components/ExecutionInsights';
import { NavigationMacro, NavigationMacroStep } from './types';
import {
  NavigationMacroManager,
  MacroRecordingBar,
  MacroPlaybackBar,
  MacroSaveModal,
  DEFAULT_PRESET_MACROS,
  MODULE_NAV_INFO
} from './components/NavigationMacroManager';

import { Terminal, X, Play, ShieldCheck, ShieldAlert, CheckCircle2, Copy, Check, Download, Search, Volume2, VolumeX, RotateCcw, Trash2, WrapText, FileJson, FileSpreadsheet, Tag, Printer, Camera, History, CheckSquare, Keyboard, PanelRightClose, PanelRightOpen, Activity, Database, LockKeyhole, Network, Sparkles, Workflow } from 'lucide-react';

/**
 * Dynamically highlights matching substrings for the currently active search query.
 */
function highlightSearchTerm(
  text: string,
  searchQuery?: string,
  theme: 'emerald_dark' | 'high_contrast' = 'emerald_dark'
): React.ReactNode {
  if (!text || !searchQuery || !searchQuery.trim()) return text;

  const escaped = searchQuery.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const segments = text.split(regex);
  if (segments.length === 1) return text;

  return segments.map((seg, i) => {
    if (seg.toLowerCase() === searchQuery.trim().toLowerCase()) {
      return (
        <mark
          key={i}
          className={`font-semibold px-0.5 rounded ${
            theme === 'high_contrast'
              ? 'bg-amber-300 text-black shadow-sm'
              : 'bg-[var(--brand-electric-cyan)]/35 text-[var(--brand-electric-cyan)] border-b border-[var(--brand-electric-cyan)]'
          }`}
        >
          {seg}
        </mark>
      );
    }
    return seg;
  });
}

/**
 * Basic syntax highlighting for native intelligence execution logs with dynamic search term highlighting.
 */
function renderHighlightedLog(
  text: string,
  theme: 'emerald_dark' | 'high_contrast',
  searchQuery?: string
): React.ReactNode {
  if (!text) return null;

  // Regex matches bracketed keywords like [ERROR], [INIT], [DONE], [TESTER], [ARCHITECT], [CODER], [DEBUGGER], [AUDIT], [WARN], [STEP]
  // or standalone status keywords like ERROR, FAIL, FAILED, FATAL, DONE, SUCCESS, PASSED, VERIFIED, INIT, START
  const regex = /(\[(?:ERROR|INIT|DONE|TESTER|ARCHITECT|CODER|DEBUGGER|AUDIT|WARN|STEP)\]|\b(?:ERROR|FAIL|FAILED|FATAL)\b|\b(?:DONE|SUCCESS|PASSED|VERIFIED)\b|\b(?:INIT|START|STARTED)\b)/gi;

  const parts = text.split(regex);
  if (parts.length === 1) return highlightSearchTerm(text, searchQuery, theme);

  return parts.map((part, index) => {
    if (!part) return null;
    const lower = part.toLowerCase();

    // Red / Rose for [ERROR], ERROR, FAIL, FAILED, FATAL
    if (lower === '[error]' || lower === 'error' || lower === 'fail' || lower === 'failed' || lower === 'fatal') {
      return (
        <span
          key={index}
          className={`font-mono font-bold px-1.5 py-0.5 rounded text-[10.5px] inline-block ${
            theme === 'high_contrast'
              ? 'bg-rose-950 text-rose-200 border border-rose-500 shadow-sm'
              : 'bg-rose-500/25 text-rose-200 border border-rose-500/40 shadow-sm shadow-rose-950/40'
          }`}
        >
          {part}
        </span>
      );
    }

    // Cyan / Sky for [INIT], INIT, START, STARTED
    if (lower === '[init]' || lower === 'init' || lower === 'start' || lower === 'started') {
      return (
        <span
          key={index}
          className={`font-mono font-bold px-1.5 py-0.5 rounded text-[10.5px] inline-block ${
            theme === 'high_contrast'
              ? 'bg-cyan-950 text-cyan-200 border border-cyan-400 shadow-sm'
              : 'bg-cyan-500/25 text-cyan-200 border border-cyan-500/40 shadow-sm shadow-cyan-950/40'
          }`}
        >
          {part}
        </span>
      );
    }

    // Emerald / Green for [DONE], DONE, SUCCESS, PASSED, VERIFIED
    if (lower === '[done]' || lower === 'done' || lower === 'success' || lower === 'passed' || lower === 'verified') {
      return (
        <span
          key={index}
          className={`font-mono font-bold px-1.5 py-0.5 rounded text-[10.5px] inline-block ${
            theme === 'high_contrast'
              ? 'bg-cyan-950 text-cyan-200 border border-cyan-400 shadow-sm'
              : 'bg-cyan-500/25 text-cyan-200 border border-cyan-500/40 shadow-sm shadow-cyan-950/40'
          }`}
        >
          {part}
        </span>
      );
    }

    // Amber for [TESTER]
    if (lower === '[tester]') {
      return (
        <span
          key={index}
          className={`font-mono font-bold px-1.5 py-0.5 rounded text-[10.5px] inline-block ${
            theme === 'high_contrast'
              ? 'bg-rose-950 text-rose-200 border border-rose-400 shadow-sm'
              : 'bg-rose-500/25 text-rose-200 border border-rose-500/40 shadow-sm shadow-rose-950/40'
          }`}
        >
          {part}
        </span>
      );
    }

    // Indigo / Violet for agent roles [ARCHITECT], [CODER], [DEBUGGER], [AUDIT], [WARN], [STEP]
    if (
      lower === '[architect]' ||
      lower === '[coder]' ||
      lower === '[debugger]' ||
      lower === '[audit]' ||
      lower === '[warn]' ||
      lower === '[step]'
    ) {
      return (
        <span
          key={index}
          className={`font-mono font-bold px-1.5 py-0.5 rounded text-[10.5px] inline-block ${
            theme === 'high_contrast'
              ? 'bg-indigo-950 text-indigo-200 border border-indigo-400 shadow-sm'
              : 'bg-indigo-500/25 text-indigo-200 border border-indigo-500/40 shadow-sm shadow-indigo-950/40'
          }`}
        >
          {part}
        </span>
      );
    }

    return <React.Fragment key={index}>{highlightSearchTerm(part, searchQuery, theme)}</React.Fragment>;
  });
}

export default function App() {
  const { t, lang } = useLanguage();
  const { role, session } = useAuth();
  const [activeModule, setActiveModule] = useState<ModuleId>('conversational_intelligence');
  const [statusData, setStatusData] = useState<SystemStatusData | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isContextOpen, setIsContextOpen] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.localStorage.getItem('zyntheor_context_panel') !== 'closed';
  });
  const [isQuickTaskOpen, setIsQuickTaskOpen] = useState(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);
  const quickGoalInputRef = useRef<HTMLInputElement | null>(null);

  // Navigation Workflow Macros State
  const [macros, setMacros] = useState<NavigationMacro[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('zyntheor_navigation_macros');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // ignore
      }
    }
    return DEFAULT_PRESET_MACROS;
  });
  const [isRecordingMacro, setIsRecordingMacro] = useState(false);
  const [recordedSteps, setRecordedSteps] = useState<NavigationMacroStep[]>([]);
  const [isMacroManagerOpen, setIsMacroManagerOpen] = useState(false);
  const [isMacroSaveModalOpen, setIsMacroSaveModalOpen] = useState(false);
  const [runningMacro, setRunningMacro] = useState<NavigationMacro | null>(null);
  const [runningStepIndex, setRunningStepIndex] = useState(0);
  const macroTimeoutRef = useRef<any>(null);

  // Persist macros
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('zyntheor_navigation_macros', JSON.stringify(macros));
      } catch {
        // ignore
      }
    }
  }, [macros]);

  // Capture activeModule switches when recording macro
  useEffect(() => {
    if (isRecordingMacro) {
      setRecordedSteps((prev) => {
        if (prev.length > 0 && prev[prev.length - 1].moduleId === activeModule) {
          return prev;
        }
        const info = MODULE_NAV_INFO[activeModule];
        return [...prev, { moduleId: activeModule, altKeyNum: info?.altKey, dwellMs: 1200 }];
      });
    }
  }, [activeModule, isRecordingMacro]);

  const handleStartMacroRecording = () => {
    const info = MODULE_NAV_INFO[activeModule];
    setRecordedSteps([{ moduleId: activeModule, altKeyNum: info?.altKey, dwellMs: 1200 }]);
    setIsRecordingMacro(true);
  };

  const handleFinishMacroRecording = () => {
    setIsRecordingMacro(false);
    if (recordedSteps.length > 0) {
      setIsMacroSaveModalOpen(true);
    }
  };

  const handleCancelMacroRecording = () => {
    setIsRecordingMacro(false);
    setRecordedSteps([]);
  };

  const handleSaveMacro = (newMacro: NavigationMacro) => {
    setMacros((prev) => {
      const idx = prev.findIndex((m) => m.id === newMacro.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = newMacro;
        return updated;
      }
      return [...prev, newMacro];
    });
  };

  const handleDeleteMacro = (macroId: string) => {
    setMacros((prev) => prev.filter((m) => m.id !== macroId));
  };

  const stopRunningMacro = () => {
    if (macroTimeoutRef.current) {
      clearTimeout(macroTimeoutRef.current);
      macroTimeoutRef.current = null;
    }
    setRunningMacro(null);
    setRunningStepIndex(0);
  };

  const executeMacro = (macro: NavigationMacro) => {
    if (!macro || macro.steps.length === 0) return;
    stopRunningMacro();

    setRunningMacro(macro);
    setRunningStepIndex(0);
    setActiveModule(macro.steps[0].moduleId);

    setMacros((prev) =>
      prev.map((m) => (m.id === macro.id ? { ...m, lastRunAt: new Date().toISOString() } : m))
    );

    const runStep = (stepIdx: number) => {
      if (stepIdx >= macro.steps.length) {
        stopRunningMacro();
        return;
      }
      setRunningStepIndex(stepIdx);
      setActiveModule(macro.steps[stepIdx].moduleId);

      const delay = macro.steps[stepIdx].dwellMs || 1200;
      macroTimeoutRef.current = setTimeout(() => {
        runStep(stepIdx + 1);
      }, delay);
    };

    if (macro.steps.length > 1) {
      const firstDelay = macro.steps[0].dwellMs || 1200;
      macroTimeoutRef.current = setTimeout(() => {
        runStep(1);
      }, firstDelay);
    } else {
      macroTimeoutRef.current = setTimeout(() => {
        stopRunningMacro();
      }, macro.steps[0].dwellMs || 1200);
    }
  };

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
  const [scrubIndex, setScrubIndex] = useState<number | null>(null);
  const [logContextMenu, setLogContextMenu] = useState<{
    visible: boolean;
    x: number;
    y: number;
    logIndex: number;
    logText: string;
  } | null>(null);
  const [contextToast, setContextToast] = useState<string | null>(null);
  const lastLogTimeRef = useRef<number | null>(null);
  const lastSpokenIndexRef = useRef<number>(-1);
  const logsContainerRef = useRef<HTMLDivElement | null>(null);
  const logsEndRef = useRef<HTMLDivElement | null>(null);

  // Real-time Audit Hash reconciler (rolling SHA-256 of quickLogs vs sealed baseline)
  const {
    rollingHash,
    fullHash,
    integrityStatus,
    isTampered,
    sealBaseline,
    restoreFromLedger,
    recompute: recomputeIntegrity
  } = useAuditIntegrity(quickLogs);

  // Real-time Hit Counter computation for logSearchQuery across active logs
  const searchHitsCount = React.useMemo(() => {
    if (!logSearchQuery.trim()) return 0;
    const q = logSearchQuery.toLowerCase();
    let count = 0;
    for (const log of quickLogs) {
      if (logTagFilter !== 'ALL' && !log.startsWith(`[${logTagFilter}]`)) continue;
      let idx = 0;
      const lower = log.toLowerCase();
      while ((idx = lower.indexOf(q, idx)) !== -1) {
        count++;
        idx += q.length;
      }
    }
    return count;
  }, [quickLogs, logSearchQuery, logTagFilter]);

  const matchingLinesCount = React.useMemo(() => {
    if (!logSearchQuery.trim()) return 0;
    const q = logSearchQuery.toLowerCase();
    return quickLogs.filter((log) => {
      const matchTag = logTagFilter === 'ALL' || log.startsWith(`[${logTagFilter}]`);
      return matchTag && log.toLowerCase().includes(q);
    }).length;
  }, [quickLogs, logSearchQuery, logTagFilter]);

  // Real-time Sentiment analysis of the log stream
  const logSentiment = React.useMemo(() => {
    return analyzeLogSentiment(quickLogs);
  }, [quickLogs]);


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

  // Scroll to scrubbed log entry when user interacts with timeline scrubber
  useEffect(() => {
    if (scrubIndex !== null && typeof document !== 'undefined') {
      const el = document.getElementById(`log-entry-${scrubIndex}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, [scrubIndex]);

  // Periodic auto-save (every 30 seconds) of current quickLogs to localStorage for session restoration
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const saveSession = () => {
      try {
        localStorage.setItem('zyntheor_quick_logs', JSON.stringify(quickLogs));
        localStorage.setItem('zyntheor_quick_logs_saved_at', new Date().toISOString());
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
    };

    const autoSaveTimer = setInterval(saveSession, 30000);
    window.addEventListener('beforeunload', saveSession);

    return () => {
      clearInterval(autoSaveTimer);
      window.removeEventListener('beforeunload', saveSession);
    };
  }, [quickLogs, logTagFilter, ttsRate, ttsPitch, ttsVolume, ttsVoiceUri, session.userId]);

  // rolling hash now owned by useAuditIntegrity(quickLogs)

  useEffect(() => {
    if (!quickDone || quickLogs.length === 0) return;
    // Seal legitimate run as the trusted baseline for tamper detection
    sealBaseline();
    if (fullHash) setVerificationHash(fullHash);
    if (execStartRef.current !== null) {
      setTotalExecMs(Math.round(performance.now() - execStartRef.current));
    }
  }, [quickDone, quickLogs, sealBaseline, fullHash]);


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

  const handleExportLogsCsv = () => {
    if (quickLogs.length === 0) return;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const escapeCsv = (str: string) => {
      const escaped = str.replace(/"/g, '""');
      return `"${escaped}"`;
    };

    const header = ['timestamp', 'tag', 'message'].join(',');
    const rows = quickLogs.map((entry, idx) => {
      const entryTime = new Date(Date.now() - (quickLogs.length - 1 - idx) * 450).toISOString();
      const match = entry.match(/^\[([A-Z0-9_]+)\]\s*(.*)$/);
      const tag = match ? match[1] : 'INFO';
      const message = match ? match[2] : entry;
      return [escapeCsv(entryTime), escapeCsv(tag), escapeCsv(message)].join(',');
    });

    const csvContent = [header, ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zyntheor-agent-logs-${timestamp}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (!logContextMenu?.visible) return;
    const handleClick = () => setLogContextMenu(null);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLogContextMenu(null);
    };
    window.addEventListener('click', handleClick);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('click', handleClick);
      window.removeEventListener('keydown', handleKey);
    };
  }, [logContextMenu]);

  const handleContextMenuCopy = async () => {
    if (!logContextMenu) return;
    try {
      await navigator.clipboard.writeText(logContextMenu.logText);
      setContextToast(lang === 'th' ? 'คัดลอกบรรทัดแล้ว' : 'Line copied to clipboard');
      setTimeout(() => setContextToast(null), 2000);
    } catch (err) {
      console.error('Failed to copy line:', err);
    }
    setLogContextMenu(null);
  };

  const handleContextMenuClear = () => {
    if (!logContextMenu) return;
    const targetIdx = logContextMenu.logIndex;
    setQuickLogs((prev) => prev.filter((_, i) => i !== targetIdx));
    setContextToast(lang === 'th' ? `ลบบรรทัด #${targetIdx + 1} แล้ว` : `Cleared line #${targetIdx + 1}`);
    setTimeout(() => setContextToast(null), 2000);
    setLogContextMenu(null);
  };

  const handleContextMenuCategorizeTester = () => {
    if (!logContextMenu) return;
    const targetIdx = logContextMenu.logIndex;
    setQuickLogs((prev) =>
      prev.map((l, i) => {
        if (i !== targetIdx) return l;
        const stripped = l.replace(/^\[[A-Z0-9_]+\]\s*/, '');
        return `[TESTER] ${stripped}`;
      })
    );
    setContextToast(lang === 'th' ? 'กำหนดประเภทเป็น [TESTER] แล้ว' : 'Categorized as [TESTER]');
    setTimeout(() => setContextToast(null), 2000);
    setLogContextMenu(null);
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

  const handleIntegrityAutoRecovery = async () => {
    const result = await restoreFromLedger();
    if (result.ok && result.logs) {
      setQuickLogs(result.logs);
      try {
        localStorage.setItem('zyntheor_quick_logs', JSON.stringify(result.logs));
      } catch { /* ignore */ }
    } else {
      console.error('Integrity Auto-Recovery failed', result.error);
    }
  };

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

  // Auto-focus quick goal input when modal opens
  useEffect(() => {
    if (isQuickTaskOpen) {
      const timer = setTimeout(() => {
        quickGoalInputRef.current?.focus();
        quickGoalInputRef.current?.select();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [isQuickTaskOpen]);

  // Global Keyboard Shortcut System for Power Users
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrlOrCmd = e.ctrlKey || e.metaKey;
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      // 1. Ctrl+K or Cmd+K: Toggle Quick Task Modal
      if (isCtrlOrCmd && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setIsQuickTaskOpen((prev) => !prev);
        return;
      }

      // 2. Ctrl+Enter or Cmd+Enter: Dispatch Native Intelligence Engine
      if (isCtrlOrCmd && e.key === 'Enter') {
        if (isQuickTaskOpen && !isQuickRunning && quickGoal.trim()) {
          e.preventDefault();
          handleRunQuickAgent();
          return;
        }
      }

      // 3. Escape: Close open modals/drawers in priority order
      if (e.key === 'Escape') {
        if (isShortcutsModalOpen) {
          e.preventDefault();
          setIsShortcutsModalOpen(false);
          return;
        }
        if (runningMacro) {
          e.preventDefault();
          stopRunningMacro();
          return;
        }
        if (isRecordingMacro) {
          e.preventDefault();
          handleCancelMacroRecording();
          return;
        }
        if (isMacroSaveModalOpen) {
          e.preventDefault();
          setIsMacroSaveModalOpen(false);
          return;
        }
        if (isMacroManagerOpen) {
          e.preventDefault();
          setIsMacroManagerOpen(false);
          return;
        }
        if (isSnapshotDrawerOpen) {
          e.preventDefault();
          setIsSnapshotDrawerOpen(false);
          return;
        }
        if (isQuickTaskOpen) {
          e.preventDefault();
          setIsQuickTaskOpen(false);
          return;
        }
        if (isMobileOpen) {
          e.preventDefault();
          setIsMobileOpen(false);
          return;
        }
      }

      // 4. Ctrl+/ or Cmd+/ or ? (when not inside an input): Toggle Keyboard Shortcuts Cheat Sheet
      if ((isCtrlOrCmd && (e.key === '/' || e.key === '?')) || (!isInput && e.key === '?')) {
        e.preventDefault();
        setIsShortcutsModalOpen((prev) => !prev);
        return;
      }

      // 4b. Navigation Macros Shortcuts
      // Alt+Shift+R: Toggle Macro Recording
      if (e.altKey && e.shiftKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        if (isRecordingMacro) {
          handleFinishMacroRecording();
        } else {
          handleStartMacroRecording();
        }
        return;
      }

      // Alt+Shift+M: Open Navigation Macro Manager
      if (e.altKey && e.shiftKey && (e.key === 'm' || e.key === 'M')) {
        e.preventDefault();
        setIsMacroManagerOpen((prev) => !prev);
        return;
      }

      // Trigger user-configured Navigation Macro (e.g. Alt+0, Alt+M, Alt+R, Alt+K, etc.)
      if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        const matched = macros.find((m) => {
          const keyClean = m.shortcutKey.replace(/^Alt\+/i, '').trim().toUpperCase();
          return e.key.toUpperCase() === keyClean;
        });
        if (matched) {
          e.preventDefault();
          executeMacro(matched);
          return;
        }
      }

      // 5. Alt+1 through Alt+9: Quick Module Navigation
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        const moduleMap: Record<string, ModuleId> = {
          '1': 'command_center',
          '2': 'conversational_intelligence',
          '3': 'intelligence_core',
          '4': 'dev_studio',
          '5': 'research_lab',
          '6': 'automation_center',
          '7': 'knowledge_hub',
          '8': 'model_laboratory',
          '9': 'governance_security'
        };
        const targetModule = moduleMap[e.key];
        if (targetModule) {
          setActiveModule(targetModule);
        }
        return;
      }

      // 6. Shortcuts while Quick Task Modal is open
      if (isQuickTaskOpen) {
        // Ctrl+Shift+C: Copy logs
        if (isCtrlOrCmd && e.shiftKey && (e.key === 'c' || e.key === 'C')) {
          e.preventDefault();
          handleCopyLogs();
          return;
        }
        // Ctrl+Shift+D: Download logs
        if (isCtrlOrCmd && e.shiftKey && (e.key === 'd' || e.key === 'D')) {
          e.preventDefault();
          handleDownloadLogs();
          return;
        }
        // Ctrl+Shift+S: Take Snapshot
        if (isCtrlOrCmd && e.shiftKey && (e.key === 's' || e.key === 'S')) {
          e.preventDefault();
          handleTakeSnapshot();
          return;
        }
        // Alt+H: Toggle Snapshot Drawer
        if (e.altKey && (e.key === 'h' || e.key === 'H')) {
          e.preventDefault();
          setIsSnapshotDrawerOpen((prev) => !prev);
          return;
        }
        // Alt+C: Clear Logs
        if (e.altKey && (e.key === 'c' || e.key === 'C')) {
          e.preventDefault();
          setQuickLogs([]);
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isQuickTaskOpen,
    isQuickRunning,
    quickGoal,
    isShortcutsModalOpen,
    isSnapshotDrawerOpen,
    isMobileOpen,
    quickLogs,
    snapshots
  ]);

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
            [RBAC_DENIED] DevStudio requires Developer or Administrator role (current: {role}). Module is not rendered for this session.
          </div>
        );
      case 'research_lab':
        return <ResearchLab />;
      case 'automation_center':
        return <AutomationCenter />;
      case 'knowledge_hub':
        return <KnowledgeHub />;
      case 'model_laboratory':
        return role === 'Developer' || role === 'Administrator' ? (
          <ModelLaboratory />
        ) : (
          <div className="p-6 rounded-2xl bg-rose-950/30 border border-rose-500/40 text-rose-200 text-xs font-mono">
            [RBAC_DENIED] ModelLaboratory requires Developer or Administrator role (current: {role}). Module is not rendered for this session.
          </div>
        );
      case 'experiment_center':
        return role === 'Developer' || role === 'Administrator' ? (
          <ExperimentCenter />
        ) : (
          <div className="p-6 rounded-2xl bg-rose-950/30 border border-rose-500/40 text-rose-200 text-xs font-mono">
            [RBAC_DENIED] ExperimentCenter requires Developer or Administrator role (current: {role}). Module is not rendered for this session.
          </div>
        );
      case 'api_platform':
        return role === 'Developer' || role === 'Administrator' ? (
          <ApiPlatform />
        ) : (
          <div className="p-6 rounded-2xl bg-rose-950/30 border border-rose-500/40 text-rose-200 text-xs font-mono">
            [RBAC_DENIED] ApiPlatform requires Developer or Administrator role (current: {role}). Module is not rendered for this session.
          </div>
        );
      case 'marketplace':
        return <Marketplace />;
      case 'subscription_billing':
        return <SubscriptionBilling statusData={statusData} onRefresh={fetchStatus} />;
      case 'analytics_bi':
        return <AnalyticsBI statusData={statusData} />;
      case 'governance_security':
        return role === 'Developer' || role === 'Administrator' ? (
          <GovernanceSecurity />
        ) : (
          <div className="p-6 rounded-2xl bg-rose-950/30 border border-rose-500/40 text-rose-200 text-xs font-mono">
            [RBAC_DENIED] GovernanceSecurity requires Developer or Administrator role (current: {role}). Module is not rendered for this session.
          </div>
        );
      case 'user_settings':
        return <UserSettings />;
      case 'admin_console':
        return role === 'Administrator' ? (
          <AdminConsole />
        ) : (
          <div className="p-6 rounded-2xl bg-rose-950/30 border border-rose-500/40 text-rose-200 text-xs font-mono">
            [RBAC_DENIED] AdminConsole requires Administrator role (current: {role}). Module is not rendered for this session.
          </div>
        );
      default:
        return <CommandCenter statusData={statusData} onNavigate={setActiveModule} onOpenQuickTask={() => setIsQuickTaskOpen(true)} />;
    }
  };

  const AuroraMark = () => (
    <img className="aurora-mark" src="/assets/zyntheor-icon.svg" alt="ZYNTHEOR Aurora" />
  );

  const ContextRail = () => {
    const model = statusData?.model;
    const audit = statusData?.audit;
    const resources = statusData?.resources?.current;
    return (
      <aside className={`context-rail ${isContextOpen ? 'context-rail-open' : 'context-rail-closed'}`} aria-label="Native context panel">
        <div className="context-rail-header">
          {isContextOpen && <span className="eyebrow">LIVE CONTEXT</span>}
          <button className="icon-button" onClick={() => setIsContextOpen((value) => {
            const next = !value;
            window.localStorage.setItem('zyntheor_context_panel', next ? 'open' : 'closed');
            return next;
          })} aria-label={isContextOpen ? 'Collapse context panel' : 'Open context panel'}>
            {isContextOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
          </button>
        </div>
        {isContextOpen && (
          <div className="context-rail-body">
            <div className="context-identity"><AuroraMark /><div><strong>Q+ Sovereign</strong><span>Native runtime · local first</span></div></div>
            <div className="context-status-line"><span><Activity className="w-3.5 h-3.5" />Runtime</span><b className={model?.weightsLoaded ? 'status-live' : 'status-muted'}>{model?.weightsLoaded ? 'WEIGHTS LOADED' : 'CHECKING'}</b></div>
            <div className="context-stat-grid">
              <div><span>Parameters</span><strong>{model ? `${(model.totalParams / 1000000).toFixed(1)}M` : '—'}</strong></div>
              <div><span>Throughput</span><strong>{resources?.tokensPerSec ? `${resources.tokensPerSec}/s` : '—'}</strong></div>
              <div><span>Audit chain</span><strong>{audit ? (audit.chainValid ? 'VALID' : 'CHECK') : '—'}</strong></div>
              <div><span>Memory</span><strong>{resources?.processRssMb ? `${resources.processRssMb} MB` : '—'}</strong></div>
            </div>
            <div className="context-section"><span className="eyebrow">KNOWLEDGE SCOPE</span><div className="context-chip"><Database className="w-3.5 h-3.5" />Documents & datasets <b>{statusData?.sandbox.fileCount ?? '—'}</b></div><div className="context-chip"><Network className="w-3.5 h-3.5" />Memory graph <b>{statusData ? 'runtime-backed' : '—'}</b></div></div>
            <div className="context-section"><span className="eyebrow">TOOL ACCESS</span><button className="context-action" onClick={() => setActiveModule('knowledge_hub')}><Sparkles className="w-3.5 h-3.5" />Knowledge workspace <span>→</span></button><button className={`context-action ${role === 'User' ? 'context-action-disabled' : ''}`} onClick={() => role !== 'User' && setActiveModule('governance_security')} disabled={role === 'User'} title={role === 'User' ? 'Developer role required' : undefined}><LockKeyhole className="w-3.5 h-3.5" />Governance & audit <span>{role === 'User' ? 'Developer' : '→'}</span></button></div>
            <div className="context-note">{statusData ? `Telemetry refreshed ${new Date(statusData.serverTime).toLocaleTimeString()}` : 'Awaiting native runtime telemetry. No mock values are shown.'}</div>
          </div>
        )}
      </aside>
    );
  };

  return (
    <div className="min-h-screen bg-[var(--app-bg)] text-[var(--app-text-primary)] flex transition-colors duration-200 app-shell">
      {/* Accessibility: Skip to main content link for keyboard users */}
      <a href="#main-content" className="skip-to-content">
        {lang === 'th' ? 'ข้ามไปยังเนื้อหาหลัก' : 'Skip to main content'}
      </a>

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
          onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
          onOpenMacros={() => setIsMacroManagerOpen(true)}
          isRecordingMacro={isRecordingMacro}
          activeMacroCount={macros.length}
          onRefreshStatus={fetchStatus}
          isRefreshing={isRefreshing}
        />

        {/* Floating Navigation Macro Controls */}
        <MacroRecordingBar
          isRecording={isRecordingMacro}
          recordedSteps={recordedSteps}
          onFinishRecording={handleFinishMacroRecording}
          onCancelRecording={handleCancelMacroRecording}
        />

        <MacroPlaybackBar
          runningMacro={runningMacro}
          currentStepIndex={runningStepIndex}
          totalSteps={runningMacro?.steps.length || 0}
          onStop={stopRunningMacro}
        />

        <div className="app-workspace">
          <main id="main-content" tabIndex={-1} className="flex-1 p-4 md:p-8 w-full mx-auto pb-24 lg:pb-12 min-w-0 focus:outline-none">
            <div className="aurora-backdrop" aria-hidden="true"><AuroraMark /></div>
            {activeModule === 'conversational_intelligence' && <div className="workspace-kicker"><span className="eyebrow">INTELLIGENCE FIRST</span><span className="live-dot" /> Native inference surface</div>}
            {renderActiveModule()}
          </main>
          <ContextRail />
        </div>

        {/* Mobile Bottom Navigation */}
        <MobileNav
          activeModule={activeModule}
          onSelectModule={setActiveModule}
          onOpenMore={() => setIsMobileOpen(true)}
        />
      </div>

      {/* Navigation Macro Modals */}
      <NavigationMacroManager
        isOpen={isMacroManagerOpen}
        onClose={() => setIsMacroManagerOpen(false)}
        macros={macros}
        onSaveMacro={handleSaveMacro}
        onDeleteMacro={handleDeleteMacro}
        onRunMacro={executeMacro}
        onStartRecording={handleStartMacroRecording}
        isRecording={isRecordingMacro}
        runningMacroId={runningMacro?.id || null}
      />

      <MacroSaveModal
        isOpen={isMacroSaveModalOpen}
        onClose={() => setIsMacroSaveModalOpen(false)}
        recordedSteps={recordedSteps}
        onSave={handleSaveMacro}
        existingShortcuts={macros.map((m) => m.shortcutKey)}
      />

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
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold" style={{ color: 'var(--app-text-secondary)' }}>
                    {lang === 'th' ? 'เป้าหมายงาน หรือคำถามเพื่อการวิเคราะห์' : 'Task Specification & Problem Goal'}
                  </label>
                  <span className="text-[10px] font-mono opacity-80 flex items-center gap-1 text-[var(--brand-muted-silver)]">
                    <span>Dispatch:</span>
                    <kbd className="px-1.5 py-0.2 rounded bg-black/40 text-[var(--brand-electric-cyan)] border border-[var(--brand-border)] font-bold text-[9px]">
                      Ctrl + Enter
                    </kbd>
                  </span>
                </div>
                <input
                  ref={quickGoalInputRef}
                  type="text"
                  value={quickGoal}
                  onChange={(e) => setQuickGoal(e.target.value)}
                  placeholder={lang === 'th' ? 'เช่น สร้าง In-Memory LRU Cache พร้อม TTL (กด Ctrl+Enter เพื่อสั่งการ)' : 'E.g. Build In-Memory LRU Cache with TTL (Press Ctrl+Enter to dispatch)'}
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
                    : 'bg-[var(--app-bg)] text-[var(--brand-muted-silver)] border-[var(--brand-border)]'
                }`}
              >
                <div
                  className={`px-3.5 py-2 flex items-center justify-between border-b ${
                    logTheme === 'high_contrast'
                      ? 'bg-zinc-950 border-white/30'
                      : 'bg-[var(--app-surface)] border-[var(--brand-border)]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider ${
                        logTheme === 'high_contrast' ? 'text-white' : 'text-[var(--brand-electric-cyan)]'
                      }`}
                    >
                      {lang === 'th' ? 'บันทึกการทำงาน (Terminal)' : 'Execution Trace'}
                    </span>
                    {logLatencyMs !== null && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[var(--app-surface)] text-[var(--brand-aurora-coral)] border border-[var(--brand-border)]">
                        {logLatencyMs} ms
                      </span>
                    )}
                    <span
                      className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono border ${
                        isTampered
                          ? 'bg-rose-500/30 text-rose-200 border-rose-400 animate-pulse'
                          : integrityStatus === 'EMPTY'
                          ? 'bg-zinc-500/10 text-zinc-400 border-zinc-500/30'
                          : 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                      }`}
                      title={`Integrity Status: ${integrityStatus} · SHA-256: ${rollingHash || 'empty'}`}
                    >
                      {isTampered ? <ShieldAlert className="w-3 h-3" /> : <ShieldCheck className="w-3 h-3" />}
                      {isTampered ? 'TAMPERED' : rollingHash ? `${rollingHash.slice(0, 8)}` : integrityStatus}
                    </span>

                    {/* Real-time Stream Sentiment Pill */}
                    {quickLogs.length > 0 && (
                      <span
                        data-testid="terminal-sentiment-pill"
                        className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono border ${
                          logSentiment.label === 'POSITIVE'
                            ? 'bg-[var(--brand-electric-cyan)]/15 text-[var(--brand-electric-cyan)] border-[var(--brand-electric-cyan)]/40'
                            : logSentiment.label === 'NEGATIVE'
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                            : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                        }`}
                        title={`Real-Time Stream Sentiment: ${logSentiment.label} (${logSentiment.confidence}%) | +${logSentiment.positiveCount} / -${logSentiment.negativeCount}`}
                      >
                        <Sparkles className="w-2.5 h-2.5" />
                        <span>{logSentiment.label}</span>
                      </span>
                    )}

                    {/* Mini Sparkline Chart: Steps vs Errors over time */}
                    {quickLogs.length > 1 && (() => {
                      let errCount = 0;
                      const total = quickLogs.length;
                      const pts: string[] = [];
                      const errDots: Array<{ x: number; y: number }> = [];

                      quickLogs.forEach((l, i) => {
                        const isErr = /\[ERROR\]|fail|error|fatal|exception/i.test(l);
                        if (isErr) errCount++;
                        const x = Number(((i / Math.max(1, total - 1)) * 58 + 3).toFixed(1));
                        const progress = (i + 1) / total;
                        const y = Number(Math.max(2, Math.min(14, 13 - progress * 9 + (isErr ? 3 : 0))).toFixed(1));
                        pts.push(`${x},${y}`);
                        if (isErr) errDots.push({ x, y });
                      });

                      return (
                        <div
                          className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded border border-[var(--brand-border)] bg-[var(--app-bg)]/80"
                          title={`Execution Steps vs Errors: ${total} steps, ${errCount} errors over time`}
                        >
                          <span className="text-[9px] font-mono text-[var(--brand-muted-silver)] uppercase tracking-wider">
                            Trend
                          </span>
                          <svg
                            width="64"
                            height="16"
                            viewBox="0 0 64 16"
                            role="img"
                            aria-label="Execution steps versus errors over time sparkline"
                            className="overflow-visible"
                          >
                            <polyline
                              fill="none"
                              stroke="var(--brand-electric-cyan)"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              points={pts.join(' ')}
                            />
                            {errDots.map((d, di) => (
                              <circle key={di} cx={d.x} cy={d.y} r="2" fill="var(--brand-aurora-coral)" />
                            ))}
                          </svg>
                        </div>
                      );
                    })()}
                  </div>
                  {isTampered && (
                    <div className="mx-3 mt-2 px-3 py-2 rounded-lg bg-rose-950/80 border border-rose-500/60 text-rose-200 text-[11px] font-mono flex flex-col gap-2 animate-pulse">
                      <div className="flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400" />
                        <span>
                          <strong>INTEGRITY ALARM:</strong> quickLogs hash no longer matches the sealed baseline.
                          Session flagged as TAMPERED — possible unauthorized browser script mutation.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleIntegrityAutoRecovery}
                        className="self-start px-3 py-1.5 rounded-md text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 hover:bg-cyan-500/30 cursor-pointer"
                      >
                        Integrity Auto-Recovery
                      </button>
                    </div>
                  )}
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
                          ? 'bg-[var(--brand-electric-cyan)]/20 text-[var(--brand-electric-cyan)] border-[var(--brand-electric-cyan)]/50'
                          : logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[var(--app-surface)] text-[var(--brand-soft-white)] border-[var(--brand-border)] hover:border-[var(--brand-electric-cyan)]'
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
                          ? 'bg-[var(--brand-electric-cyan)]/20 text-[var(--brand-electric-cyan)] border-[var(--brand-electric-cyan)]/50'
                          : logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[var(--app-surface)] text-[var(--brand-soft-white)] border-[var(--brand-border)] hover:border-[var(--brand-electric-cyan)]'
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
                          : 'bg-[var(--app-surface)] text-[var(--brand-soft-white)] border-[var(--brand-border)] hover:border-[var(--brand-electric-cyan)]'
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
                          ? 'bg-[var(--brand-electric-cyan)]/20 text-[var(--brand-electric-cyan)] border-[var(--brand-electric-cyan)]/50'
                          : logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[var(--app-surface)] text-[var(--brand-soft-white)] border-[var(--brand-border)] hover:border-[var(--brand-electric-cyan)]'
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
                          ? 'bg-[var(--brand-electric-cyan)]/20 text-[var(--brand-electric-cyan)] border-[var(--brand-electric-cyan)]/50'
                          : logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[var(--app-surface)] text-[var(--brand-soft-white)] border-[var(--brand-border)] hover:border-[var(--brand-electric-cyan)]'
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
                          : 'bg-[var(--app-surface)] text-[var(--brand-soft-white)] border-[var(--brand-border)] hover:border-rose-400 hover:text-rose-300'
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
                          : 'bg-[var(--app-surface)] text-[var(--brand-soft-white)] border-[var(--brand-border)] hover:border-[var(--brand-electric-cyan)]'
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
                          : 'bg-[var(--app-surface)] text-[var(--brand-soft-white)] border-[var(--brand-border)] hover:border-[var(--brand-electric-cyan)]'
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
                          : 'bg-[var(--app-surface)] text-[var(--brand-soft-white)] border-[var(--brand-border)] hover:border-[var(--brand-electric-cyan)]'
                      }`}
                    >
                      <FileJson className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleExportLogsCsv}
                      disabled={quickLogs.length === 0}
                      title={lang === 'th' ? 'ส่งออก CSV' : 'Export to CSV'}
                      aria-label="Export to CSV"
                      className={`p-1.5 rounded-md transition-colors cursor-pointer border disabled:opacity-40 disabled:cursor-not-allowed ${
                        logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[var(--app-surface)] text-[var(--brand-soft-white)] border-[var(--brand-border)] hover:border-[var(--brand-electric-cyan)] hover:text-[var(--brand-electric-cyan)]'
                      }`}
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleExportLogsPdf}
                      disabled={quickLogs.length === 0}
                      title={lang === 'th' ? 'ส่งออก PDF' : 'Export formatted PDF'}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer border disabled:opacity-40 disabled:cursor-not-allowed ${
                        logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[var(--app-surface)] text-[var(--brand-soft-white)] border-[var(--brand-border)] hover:border-[var(--brand-electric-cyan)]'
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
                          : 'bg-[var(--app-surface)] text-[var(--brand-soft-white)] border-[var(--brand-border)] hover:border-[var(--brand-electric-cyan)]'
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
                          : 'bg-[var(--app-surface)] text-[var(--brand-soft-white)] border-[var(--brand-border)] hover:border-[var(--brand-electric-cyan)]'
                      }`}
                    >
                      {copiedLogs ? (
                        <Check className="w-3.5 h-3.5 text-[var(--brand-electric-cyan)]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsShortcutsModalOpen(true)}
                      title={lang === 'th' ? 'แป้นพิมพ์ลัด (Ctrl+/ หรือ ?)' : 'Keyboard Shortcuts (Ctrl+/ or ?)'}
                      className={`flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-mono transition-colors cursor-pointer border ${
                        logTheme === 'high_contrast'
                          ? 'bg-zinc-900 text-white border-white/40 hover:bg-zinc-800'
                          : 'bg-[var(--app-surface)] text-[var(--brand-electric-cyan)] border-[var(--brand-border)] hover:border-[var(--brand-electric-cyan)]'
                      }`}
                    >
                      <Keyboard className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Shortcuts</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLogTheme((prev) => (prev === 'emerald_dark' ? 'high_contrast' : 'emerald_dark'))
                      }
                      className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer border ${
                        logTheme === 'high_contrast'
                          ? 'bg-white text-black border-white hover:bg-zinc-200'
                          : 'bg-[var(--app-surface)] text-[var(--brand-soft-white)] border-[var(--brand-border)] hover:border-[var(--brand-electric-cyan)]'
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
                      : 'bg-[var(--app-surface)] border-[var(--brand-border)]'
                  }`}
                >
                  <div className="relative flex-1 min-w-[170px] flex items-center">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--brand-muted-silver)] pointer-events-none" />
                    <input
                      type="text"
                      value={logSearchQuery}
                      onChange={(e) => setLogSearchQuery(e.target.value)}
                      placeholder={lang === 'th' ? 'ค้นหาในบันทึก...' : 'Filter logs by text...'}
                      className={`w-full pl-8 ${logSearchQuery ? 'pr-8' : 'pr-2.5'} py-1 rounded-md text-[11px] focus:outline-none border ${
                        logTheme === 'high_contrast'
                          ? 'bg-black text-white border-white/30 placeholder:text-zinc-500'
                          : 'bg-[var(--app-bg)] text-[var(--brand-soft-white)] border-[var(--brand-border)] placeholder:text-[var(--brand-muted-silver)]/60'
                      }`}
                    />
                    {logSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setLogSearchQuery('')}
                        title={lang === 'th' ? 'ล้างคำค้นหา' : 'Clear search query'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--brand-muted-silver)] hover:text-white cursor-pointer p-0.5"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Visual Hit Counter next to log search input */}
                  <div
                    data-testid="log-hit-counter"
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold shrink-0 transition-all border ${
                      !logSearchQuery.trim()
                        ? 'bg-[var(--app-bg)] text-[var(--brand-muted-silver)] border-[var(--brand-border)] opacity-80'
                        : searchHitsCount > 0
                        ? 'bg-[var(--brand-electric-cyan)]/15 text-[var(--brand-electric-cyan)] border-[var(--brand-electric-cyan)]/40 shadow-sm shadow-[var(--brand-electric-cyan)]/10'
                        : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                    }`}
                    title={
                      logSearchQuery.trim()
                        ? `${searchHitsCount} match${searchHitsCount === 1 ? '' : 'es'} across ${matchingLinesCount} log entries`
                        : 'Hit Counter: Real-time match count for log search query'
                    }
                  >
                    <span className="text-[10px] uppercase tracking-wider opacity-70">
                      {lang === 'th' ? 'พบ:' : 'Hits:'}
                    </span>
                    <span className="font-bold text-xs">
                      {searchHitsCount}
                    </span>
                    <span className="text-[10px] opacity-75">
                      {searchHitsCount === 1 ? 'match' : 'matches'}
                    </span>
                  </div>
                  <select
                    value={logTagFilter}
                    onChange={(e) =>
                      setLogTagFilter(e.target.value as 'ALL' | 'INIT' | 'TESTER' | 'DONE' | 'ERROR')
                    }
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold focus:outline-none border cursor-pointer ${
                      logTheme === 'high_contrast'
                        ? 'bg-black text-white border-white/30'
                        : 'bg-[var(--app-bg)] text-[var(--brand-soft-white)] border-[var(--brand-border)]'
                    }`}
                  >
                    <option value="ALL">All Tags</option>
                    <option value="INIT">[INIT]</option>
                    <option value="TESTER">[TESTER]</option>
                    <option value="DONE">[DONE]</option>
                    <option value="ERROR">[ERROR]</option>
                  </select>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-[var(--brand-muted-silver)]">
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
                      className="w-14 accent-[var(--brand-electric-cyan)] cursor-pointer"
                      title="TTS Speech Rate"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-[var(--brand-muted-silver)]">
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
                      className="w-14 accent-[var(--brand-aurora-coral)] cursor-pointer"
                      title="TTS Pitch"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-[var(--brand-muted-silver)]">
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
                      className="w-14 accent-[var(--brand-electric-cyan)] cursor-pointer"
                      title="TTS Volume Gain"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-[var(--brand-muted-silver)]">
                    <label htmlFor="tts-voice-dropdown" className="text-[10px] shrink-0">Voice</label>
                    <select
                      id="tts-voice-dropdown"
                      value={ttsVoiceUri}
                      onChange={(e) => {
                        setTtsVoiceUri(e.target.value);
                        localStorage.setItem('zyntheor_tts_voice', e.target.value);
                      }}
                      aria-label="Select system voice from speechSynthesis"
                      className="max-w-[150px] px-2 py-1 rounded-md text-[10px] font-mono bg-[var(--app-bg)] text-[var(--brand-soft-white)] border border-[var(--brand-border)] cursor-pointer truncate"
                      title="Choose preferred system voice for log reading"
                    >
                      <option value="">{ttsVoices.length > 0 ? 'Default Voice' : 'Default (Scanning voices...)'}</option>
                      {ttsVoices.map((v) => (
                        <option key={v.voiceURI} value={v.voiceURI}>
                          {v.name} ({v.lang}){v.default ? ' [Default]' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                {bulkMode && selectedLogIndices.length > 0 && (
                  <div className="px-3.5 py-1.5 flex items-center gap-2 bg-[var(--app-surface)] border-b border-[var(--brand-border)] text-[10px] font-mono">
                    <span className="text-[var(--brand-electric-cyan)] font-bold">{selectedLogIndices.length} selected</span>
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
                      className="px-2 py-0.5 rounded bg-[var(--app-bg)] text-[var(--brand-soft-white)] border border-[var(--brand-border)] cursor-pointer"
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
                      className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 cursor-pointer"
                    >
                      Categorize [AUDIT]
                    </button>
                  </div>
                )}
                {showPerfMetrics && (
                  <div className="px-3.5 py-1.5 flex items-center gap-4 bg-[var(--app-surface)] border-b border-[var(--brand-border)] text-[10px] font-mono text-[var(--brand-muted-silver)]">
                    <span>
                      Total Execution: <strong className="text-[var(--brand-soft-white)]">{totalExecMs !== null ? `${totalExecMs} ms` : 'Running / N/A'}</strong>
                    </span>
                    <span>
                      Throughput:{' '}
                      <strong className="text-[var(--brand-electric-cyan)]">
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
                      : 'bg-[var(--app-bg)] border-[var(--brand-border)] text-[var(--brand-muted-silver)]'
                  }`}
                >
                  <span className="text-rose-400 font-bold">
                    ERROR: {quickLogs.filter((l) => l.includes('[ERROR]')).length}
                  </span>
                  <span className="text-rose-400 font-bold">
                    TESTER: {quickLogs.filter((l) => l.includes('[TESTER]')).length}
                  </span>
                  <span className="text-cyan-400 font-bold">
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
                            stroke="var(--brand-electric-cyan)"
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

                {/* Interactive Execution Timeline Scrubber with Performance Heatmap & System State Snapshots */}
                {quickLogs.length > 0 && (
                  <div className="p-3 border-b border-[var(--brand-border)] bg-[var(--app-surface)]">
                    <ExecutionTimelineScrubber
                      logs={quickLogs}
                      activeIndex={scrubIndex}
                      onSelectIndex={setScrubIndex}
                      lang={lang}
                    />
                  </div>
                )}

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
                  className="p-4 max-h-56 overflow-y-auto space-y-1.5 focus:outline-none focus:ring-1 focus:ring-[var(--brand-electric-cyan)]/40"
                >
                  {quickLogs.length === 0 ? (
                    <span className={logTheme === 'high_contrast' ? 'text-zinc-300 italic' : 'text-[var(--brand-muted-silver)]/70 italic'}>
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
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                          : tag === 'TESTER'
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                          : tag === 'INIT'
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                          : 'bg-[var(--app-surface)] text-[var(--brand-muted-silver)] border-[var(--brand-border)]';

                      const isNegative = /\[ERROR\]|fail|error|blocked/i.test(log);
                      const isPositive = /\[DONE\]|success|verified|exitCode:\s*0|passed/i.test(log);
                      const sentimentDotClass = isNegative
                        ? 'bg-rose-400'
                        : isPositive
                        ? 'bg-cyan-400'
                        : 'bg-rose-400';

                      return (
                        <div
                          key={idx}
                          id={`log-entry-${idx}`}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setLogContextMenu({
                              visible: true,
                              x: e.clientX,
                              y: e.clientY,
                              logIndex: idx,
                              logText: log
                            });
                          }}
                          className={`text-[11px] leading-relaxed flex items-start gap-2 p-1 rounded transition-colors select-text ${
                            scrubIndex === idx
                              ? 'bg-cyan-500/15 border border-cyan-400/60 ring-1 ring-cyan-400/40 shadow-sm'
                              : ''
                          } ${
                            logTheme === 'high_contrast' ? 'text-white' : 'text-[var(--brand-soft-white)]'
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
                              className="mt-1 accent-[var(--brand-electric-cyan)] cursor-pointer shrink-0"
                            />
                          )}
                          <span
                            className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${sentimentDotClass}`}
                            title={isNegative ? 'Alert' : isPositive ? 'Positive' : 'Neutral'}
                          />
                          <span className="text-[10px] text-[var(--brand-muted-silver)]/50 shrink-0 select-none w-5 text-right">
                            {idx + 1}
                          </span>
                          <span className="text-[10px] text-[var(--brand-muted-silver)]/70 shrink-0 select-none">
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
                            {renderHighlightedLog(message, logTheme, logSearchQuery)}
                          </span>
                        </div>
                      );
                    })
                  )}
                  <div ref={logsEndRef} />
                </div>
              </div>

              {/* Execution Insights Section with Real-Time Sentiment Indicator and NLP 3-Bullet Summary */}
              {(quickDone || (!isQuickRunning && quickLogs.length > 1)) && (
                <ExecutionInsights
                  logs={quickLogs}
                  goal={quickGoal}
                  isFinished={quickDone || !isQuickRunning}
                  totalExecMs={totalExecMs}
                  verificationHash={verificationHash}
                  lang={lang}
                  theme={logTheme}
                />
              )}

              {quickDone && (
                <div 
                  className="flex flex-col gap-1 p-3 rounded-xl text-xs font-semibold"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--brand-electric-cyan) 12%, transparent)',
                    color: 'var(--status-verified)',
                    border: '1px solid color-mix(in srgb, var(--brand-electric-cyan) 30%, transparent)'
                  }}
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-cyan-500" />
                    <span>
                      {lang === 'th'
                        ? 'การทำงานเสร็จสิ้น (exitCode 0) บันทึก SHA-256 ลง Audit Ledger สำเร็จ'
                        : 'Execution verified with exitCode 0 in /workspace. SHA-256 logged.'}
                    </span>
                  </div>
                  {verificationHash && (
                    <div className="text-[10px] font-mono text-[var(--brand-muted-silver)] truncate">
                      Verification Hash (SHA-256): {verificationHash}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div 
              className="px-6 py-3 flex items-center justify-between"
              style={{
                borderTop: '1px solid var(--app-card-border)',
                backgroundColor: 'var(--app-surface)'
              }}
            >
              <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono text-[var(--brand-muted-silver)]">
                <span>Shortcut:</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/30 border border-[var(--brand-border)] text-[var(--brand-electric-cyan)] font-bold text-[10px]">
                  Ctrl + Enter
                </kbd>
                <span className="opacity-60">to dispatch</span>
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <button
                  onClick={() => setIsQuickTaskOpen(false)}
                  className="px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
                  style={{ color: 'var(--app-text-secondary)' }}
                >
                  {lang === 'th' ? 'ปิด (Esc)' : 'Close (Esc)'}
                </button>
                <button
                  onClick={handleRunQuickAgent}
                  disabled={isQuickRunning}
                  className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white vivid-gradient-brand rounded-xl shadow-md hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  {isQuickRunning 
                    ? (lang === 'th' ? 'กำลังประมวลผล...' : 'Dispatching Engine...') 
                    : (lang === 'th' ? 'สั่งการประมวลผล (Ctrl+Enter)' : 'Dispatch Engine (Ctrl+Enter)')}
                </button>
              </div>
            </div>
          </div>

          {/* Right-click Context Menu for Log Entries */}
          {logContextMenu?.visible && (
            <div
              style={{
                position: 'fixed',
                left: `${Math.min(logContextMenu.x, (typeof window !== 'undefined' ? window.innerWidth : 800) - 220)}px`,
                top: `${Math.min(logContextMenu.y, (typeof window !== 'undefined' ? window.innerHeight : 600) - 180)}px`,
                zIndex: 99999
              }}
              onClick={(e) => e.stopPropagation()}
              className="w-52 rounded-xl border border-[var(--brand-border)] bg-[var(--app-surface-elevated)] shadow-2xl p-1.5 font-mono text-xs flex flex-col gap-1 backdrop-blur-md"
              role="menu"
              aria-label="Log entry context menu"
            >
              <div className="px-2 py-1 text-[10px] text-[var(--brand-muted-silver)] border-b border-[var(--brand-border)] flex items-center justify-between">
                <span>Line #{logContextMenu.logIndex + 1}</span>
                <kbd className="text-[9px] opacity-70">Esc</kbd>
              </div>

              <button
                type="button"
                onClick={handleContextMenuCopy}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] text-[var(--brand-soft-white)] hover:bg-[var(--app-bg)] hover:text-[var(--brand-electric-cyan)] transition-colors cursor-pointer text-left w-full"
                role="menuitem"
              >
                <Copy className="w-3.5 h-3.5 text-[var(--brand-electric-cyan)]" />
                <span>{lang === 'th' ? 'คัดลอกบรรทัด' : 'Copy line'}</span>
              </button>

              <button
                type="button"
                onClick={handleContextMenuCategorizeTester}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] text-[var(--brand-soft-white)] hover:bg-[var(--app-bg)] hover:text-[var(--brand-aurora-coral)] transition-colors cursor-pointer text-left w-full"
                role="menuitem"
              >
                <Tag className="w-3.5 h-3.5 text-[var(--brand-aurora-coral)]" />
                <span>{lang === 'th' ? 'ระบุเป็น [TESTER]' : 'Categorize as [TESTER]'}</span>
              </button>

              <div className="border-t border-[var(--brand-border)] my-0.5" />

              <button
                type="button"
                onClick={handleContextMenuClear}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] text-rose-300 hover:bg-rose-500/20 hover:text-rose-200 transition-colors cursor-pointer text-left w-full"
                role="menuitem"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                <span>{lang === 'th' ? 'ลบบรรทัดนี้' : 'Clear line'}</span>
              </button>
            </div>
          )}

          {/* Context Feedback Toast */}
          {contextToast && (
            <div className="fixed bottom-6 right-6 z-[99999] px-3 py-1.5 rounded-lg bg-[var(--app-surface-elevated)] border border-[var(--brand-electric-cyan)] text-[var(--brand-electric-cyan)] font-mono text-xs shadow-xl flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-[var(--brand-electric-cyan)]" />
              <span>{contextToast}</span>
            </div>
          )}
        </div>
      )}

      {/* Snapshot Comparison Sidebar Overlay */}
      {isSnapshotDrawerOpen && (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-[var(--app-surface)] border-l border-[var(--brand-border)] h-full flex flex-col shadow-2xl">
            <div className="px-5 py-4 flex items-center justify-between border-b border-[var(--brand-border)] bg-[var(--app-surface)]">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[var(--brand-electric-cyan)]" />
                <h3 className="text-sm font-bold text-[var(--brand-soft-white)]">
                  Execution Snapshots ({snapshots.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsSnapshotDrawerOpen(false)}
                className="p-1 rounded-lg text-[var(--brand-muted-silver)] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex-1 overflow-y-auto space-y-3">
              {snapshots.length === 0 ? (
                <div className="text-xs text-[var(--brand-muted-silver)] italic">
                  No snapshots saved yet. Click the camera icon in the log header to save a snapshot.
                </div>
              ) : (
                snapshots.map((snap) => (
                  <div
                    key={snap.id}
                    className="p-3 rounded-xl bg-[var(--app-bg)] border border-[var(--brand-border)] space-y-2"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[var(--brand-electric-cyan)] font-bold">{snap.logs.length} entries</span>
                      <span className="text-[var(--brand-muted-silver)]">{new Date(snap.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <div className="text-xs font-semibold text-[var(--brand-soft-white)] truncate">{snap.goal}</div>
                    <div className="max-h-32 overflow-y-auto bg-[var(--app-surface)] p-2 rounded-lg border border-[var(--brand-border)] font-mono text-[10px] text-[var(--brand-muted-silver)] space-y-1">
                      {snap.logs.map((l, i) => (
                        <div key={i} className="truncate">
                          <span className="opacity-50 mr-1.5">{i + 1}.</span>
                          {renderHighlightedLog(l, logTheme)}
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

      {/* Keyboard Shortcuts Cheat Sheet Modal */}
      {isShortcutsModalOpen && (
        <div className="fixed inset-0 z-[70] bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="rounded-3xl w-full max-w-xl border shadow-2xl overflow-hidden flex flex-col max-h-[85vh] transition-colors"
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
                  <Keyboard className="w-4 h-4 text-[var(--brand-aurora-coral)]" />
                </div>
                <div>
                  <h3 className="font-bold text-sm tracking-tight" style={{ color: 'var(--app-text-primary)' }}>
                    {lang === 'th' ? 'แป้นพิมพ์ลัดสำหรับผู้ใช้ขั้นสูง' : 'Power User Keyboard Shortcuts'}
                  </h3>
                  <p className="text-[11px]" style={{ color: 'var(--app-text-secondary)' }}>
                    {lang === 'th' ? 'สั่งการระบบ Native Intelligence ได้อย่างรวดเร็วโดยไม่ต้องใช้เมาส์' : 'Operate ZYNTHEOR at maximum velocity without mouse dependencies'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsShortcutsModalOpen(false)}
                className="p-1.5 rounded-lg transition-colors cursor-pointer"
                style={{ color: 'var(--app-text-secondary)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto">
              {/* Category 1: Execution & Dispatch */}
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--brand-electric-cyan)] mb-2.5 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>{lang === 'th' ? 'การสั่งการและควบคุม Modal' : 'Intelligence Dispatch & Modals'}</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)]">{lang === 'th' ? 'เปิด/ปิด หน้าต่างด่วน' : 'Toggle Quick Task'}</span>
                    <kbd className="px-2 py-0.5 rounded bg-black/40 text-[var(--brand-aurora-coral)] font-mono font-bold text-[11px] border border-[var(--brand-border)]">
                      Ctrl + K
                    </kbd>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)]">{lang === 'th' ? 'สั่งการประมวลผลทันที' : 'Dispatch Engine'}</span>
                    <kbd className="px-2 py-0.5 rounded bg-black/40 text-[var(--brand-electric-cyan)] font-mono font-bold text-[11px] border border-[var(--brand-border)]">
                      Ctrl + Enter
                    </kbd>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)]">{lang === 'th' ? 'ปิดหน้าต่าง / ถอยกลับ' : 'Close Active Modal'}</span>
                    <kbd className="px-2 py-0.5 rounded bg-black/40 text-[var(--brand-soft-white)] font-mono font-bold text-[11px] border border-[var(--brand-border)]">
                      Esc
                    </kbd>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)]">{lang === 'th' ? 'เปิดหน้านี้ (คำแนะนำ)' : 'Show Shortcuts'}</span>
                    <kbd className="px-2 py-0.5 rounded bg-black/40 text-[var(--brand-electric-cyan)] font-mono font-bold text-[11px] border border-[var(--brand-border)]">
                      Ctrl + / or ?
                    </kbd>
                  </div>
                </div>
              </div>

              {/* Category 2: Trace & Terminal Actions */}
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--brand-aurora-coral)] mb-2.5 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5" />
                  <span>{lang === 'th' ? 'การจัดการบันทึกและสแนปช็อต' : 'Trace & Audit Log Management'}</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)]">{lang === 'th' ? 'คัดลอกบันทึกทั้งหมด' : 'Copy Full Trace'}</span>
                    <kbd className="px-2 py-0.5 rounded bg-black/40 text-[var(--brand-soft-white)] font-mono font-bold text-[11px] border border-[var(--brand-border)]">
                      Ctrl + Shift + C
                    </kbd>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)]">{lang === 'th' ? 'ดาวน์โหลดไฟล์ .log' : 'Download .log File'}</span>
                    <kbd className="px-2 py-0.5 rounded bg-black/40 text-[var(--brand-soft-white)] font-mono font-bold text-[11px] border border-[var(--brand-border)]">
                      Ctrl + Shift + D
                    </kbd>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)]">{lang === 'th' ? 'บันทึก Snapshot' : 'Take Snapshot'}</span>
                    <kbd className="px-2 py-0.5 rounded bg-black/40 text-[var(--brand-electric-cyan)] font-mono font-bold text-[11px] border border-[var(--brand-border)]">
                      Ctrl + Shift + S
                    </kbd>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)]">{lang === 'th' ? 'ประวัติ Snapshots' : 'Snapshot Drawer'}</span>
                    <kbd className="px-2 py-0.5 rounded bg-black/40 text-[var(--brand-aurora-coral)] font-mono font-bold text-[11px] border border-[var(--brand-border)]">
                      Alt + H
                    </kbd>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)]">{lang === 'th' ? 'ล้างบันทึกปัจจุบัน' : 'Clear Logs'}</span>
                    <kbd className="px-2 py-0.5 rounded bg-black/40 text-rose-300 font-mono font-bold text-[11px] border border-[var(--brand-border)]">
                      Alt + C
                    </kbd>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)]">{lang === 'th' ? 'เลื่อนบนสุด / ล่างสุด' : 'Scroll Top / End'}</span>
                    <kbd className="px-2 py-0.5 rounded bg-black/40 text-[var(--brand-muted-silver)] font-mono font-bold text-[10px] border border-[var(--brand-border)]">
                      Ctrl + Home / End
                    </kbd>
                  </div>
                </div>
              </div>

              {/* Category 3: Quick Navigation */}
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 mb-2.5 flex items-center gap-1.5">
                  <span>{lang === 'th' ? 'การสลับโมดูลระบบด่วน' : 'Rapid Module Switching (Alt + 1..9)'}</span>
                </h4>
                <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
                  <div className="p-2 rounded-lg bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)] truncate">1. Command</span>
                    <kbd className="text-[var(--brand-aurora-coral)]">Alt+1</kbd>
                  </div>
                  <div className="p-2 rounded-lg bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)] truncate">2. Chat</span>
                    <kbd className="text-[var(--brand-aurora-coral)]">Alt+2</kbd>
                  </div>
                  <div className="p-2 rounded-lg bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)] truncate">3. Core</span>
                    <kbd className="text-[var(--brand-aurora-coral)]">Alt+3</kbd>
                  </div>
                  <div className="p-2 rounded-lg bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)] truncate">4. DevStudio</span>
                    <kbd className="text-[var(--brand-aurora-coral)]">Alt+4</kbd>
                  </div>
                  <div className="p-2 rounded-lg bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)] truncate">5. Research</span>
                    <kbd className="text-[var(--brand-aurora-coral)]">Alt+5</kbd>
                  </div>
                  <div className="p-2 rounded-lg bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)] truncate">6. Auto</span>
                    <kbd className="text-[var(--brand-aurora-coral)]">Alt+6</kbd>
                  </div>
                  <div className="p-2 rounded-lg bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)] truncate">7. Knowledge</span>
                    <kbd className="text-[var(--brand-aurora-coral)]">Alt+7</kbd>
                  </div>
                  <div className="p-2 rounded-lg bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)] truncate">8. ModelLab</span>
                    <kbd className="text-[var(--brand-aurora-coral)]">Alt+8</kbd>
                  </div>
                  <div className="p-2 rounded-lg bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)] truncate">9. Governance</span>
                    <kbd className="text-[var(--brand-aurora-coral)]">Alt+9</kbd>
                  </div>
                </div>
              </div>

              {/* Category 4: Navigation Workflow Macros */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--brand-electric-cyan)] flex items-center gap-1.5">
                    <Workflow className="w-3.5 h-3.5" />
                    <span>{lang === 'th' ? 'แมโครนำทางอัตโนมัติ (Navigation Macros)' : 'Navigation Workflow Macros'}</span>
                  </h4>
                  <button
                    onClick={() => {
                      setIsShortcutsModalOpen(false);
                      setIsMacroManagerOpen(true);
                    }}
                    className="text-[10px] text-[var(--brand-electric-cyan)] hover:underline cursor-pointer"
                  >
                    {lang === 'th' ? 'จัดการทั้งหมด →' : 'manage all →'}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="p-2.5 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)]">{lang === 'th' ? 'เริ่ม/หยุด บันทึกแมโคร' : 'Toggle Record Macro'}</span>
                    <kbd className="px-2 py-0.5 rounded bg-black/40 text-rose-300 font-bold border border-[var(--brand-border)]">
                      Alt + Shift + R
                    </kbd>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                    <span className="text-[var(--brand-muted-silver)]">{lang === 'th' ? 'เปิดศูนย์จัดการแมโคร' : 'Open Macro Manager'}</span>
                    <kbd className="px-2 py-0.5 rounded bg-black/40 text-[var(--brand-electric-cyan)] font-bold border border-[var(--brand-border)]">
                      Alt + Shift + M
                    </kbd>
                  </div>
                  {macros.map((m) => (
                    <div key={m.id} className="p-2.5 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] flex items-center justify-between">
                      <span className="text-[var(--brand-soft-white)] truncate pr-2 font-sans font-medium text-xs">{m.name}</span>
                      <kbd className="px-2 py-0.5 rounded bg-black/40 text-[var(--brand-aurora-coral)] font-bold border border-[var(--brand-border)] shrink-0">
                        {m.shortcutKey}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div
              className="px-6 py-3 flex items-center justify-between"
              style={{
                borderTop: '1px solid var(--app-card-border)',
                backgroundColor: 'var(--app-surface)'
              }}
            >
              <span className="text-[11px] font-mono text-[var(--brand-muted-silver)]">
                {lang === 'th' ? 'รองรับทั้ง macOS (⌘) และ Windows/Linux (Ctrl)' : 'Compatible with macOS (Cmd) & Linux/Windows (Ctrl)'}
              </span>
              <button
                type="button"
                onClick={() => setIsShortcutsModalOpen(false)}
                className="px-4 py-1.5 text-xs font-semibold rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] text-[var(--brand-soft-white)] hover:border-[var(--brand-electric-cyan)] transition-colors cursor-pointer"
              >
                {lang === 'th' ? 'ปิดหน้านี้ (Esc)' : 'Dismiss (Esc)'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
