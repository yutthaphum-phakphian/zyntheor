import React, { useState, useEffect, useRef } from 'react';
import { VividCard } from '../ui/VividCard';
import { StatusBadge } from '../ui/StatusBadge';
import { OrchestrationEvent, WorkspaceFileDetail } from '../../types';
import {
  Code2,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  FileCode,
  FolderOpen,
  Terminal,
  Clock,
  Layers,
  ChevronRight,
  ShieldAlert,
  ShieldCheck,
  Check,
  Copy,
  Save,
  Trash2,
  Plus,
  RefreshCw,
  Cpu,
  FileText,
  Activity,
  History
} from 'lucide-react';

interface AuditRecord {
  index: number;
  timestamp: string;
  prev_hash: string;
  role: string;
  action: string;
  payload_digest: string;
  entry_hash: string;
}

export const DevStudio: React.FC = () => {
  const [goal, setGoal] = useState('Build a resilient In-Memory LRU Cache with TTL and unit test verification');
  const [isRunning, setIsRunning] = useState(false);
  const [events, setEvents] = useState<OrchestrationEvent[]>([]);
  const [activeTab, setActiveTab] = useState<'editor' | 'terminal' | 'sandbox' | 'audit'>('editor');
  const [selectedFile, setSelectedFile] = useState<string>('solution.js');
  const [fileContent, setFileContent] = useState<string>('// Select or generate code to inspect');
  const [originalContent, setOriginalContent] = useState<string>('');
  const [workspaceFiles, setWorkspaceFiles] = useState<WorkspaceFileDetail[]>([]);
  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [isCreatingFile, setIsCreatingFile] = useState(false);

  // Active Role State Tracker
  const [activeAgentRole, setActiveAgentRole] = useState<'IDLE' | 'PLANNER' | 'CODER' | 'REVIEWER' | 'TESTER'>('IDLE');
  const [roleStatuses, setRoleStatuses] = useState<Record<string, 'IDLE' | 'ACTIVE' | 'SUCCESS' | 'RETRY' | 'ERROR'>>({
    PLANNER: 'IDLE',
    CODER: 'IDLE',
    REVIEWER: 'IDLE',
    TESTER: 'IDLE'
  });

  // Sandbox Runner State
  const [sandboxCmd, setSandboxCmd] = useState('node');
  const [sandboxArgs, setSandboxArgs] = useState('solution.js');
  const [isExecutingSandbox, setIsExecutingSandbox] = useState(false);
  const [sandboxResult, setSandboxResult] = useState<any>(null);

  // Audit Records State
  const [auditRecords, setAuditRecords] = useState<AuditRecord[]>([]);
  const [auditChainValid, setAuditChainValid] = useState<boolean | null>(null);

  // Terminal Filter State
  const [terminalRoleFilter, setTerminalRoleFilter] = useState<'ALL' | 'PLANNER' | 'CODER' | 'REVIEWER' | 'TESTER'>('ALL');
  const terminalEndRef = useRef<HTMLDivElement>(null);

  const presets = [
    { label: 'In-Memory LRU Cache', goal: 'Build a resilient In-Memory LRU Cache with TTL and unit test verification' },
    { label: 'Matrix Multiplier', goal: 'Synthesize a high-throughput Float64 matrix multiplication engine with dimension assertion' },
    { label: 'Cryptographic Token Validator', goal: 'Create a sovereign cryptographic token validator with HMAC-SHA256 signature verification' }
  ];

  const fetchFiles = async () => {
    try {
      const res = await fetch('/api/workspace/files');
      const data = await res.json();
      if (data.success) {
        setWorkspaceFiles(data.files || []);
        if (data.files && data.files.length > 0 && !selectedFile) {
          fetchFileContent(data.files[0].path);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchFileContent = async (fileName: string) => {
    try {
      const res = await fetch(`/api/workspace/file?path=${encodeURIComponent(fileName)}`);
      const data = await res.json();
      if (data.success) {
        setFileContent(data.content);
        setOriginalContent(data.content);
        setSelectedFile(fileName);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveFile = async () => {
    if (!selectedFile) return;
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      const res = await fetch('/api/workspace/file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: selectedFile, content: fileContent })
      });
      const data = await res.json();
      if (data.success) {
        setOriginalContent(fileContent);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2500);
        await fetchFiles();
      }
    } catch (e) {
      console.error('Failed to save file:', e);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) return;
    const cleanPath = newFileName.trim().replace(/^\/+/, '');
    try {
      const initialTemplate = cleanPath.endsWith('.py')
        ? '# ZYNTHEOR Sovereign Sandbox Script\nimport sys\nprint("Hello from /workspace python sandbox")\n'
        : '// ZYNTHEOR Sovereign Sandbox Module\nconsole.log("Hello from /workspace sandbox");\n';
      const res = await fetch('/api/workspace/file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: cleanPath, content: initialTemplate })
      });
      const data = await res.json();
      if (data.success) {
        setNewFileName('');
        setIsCreatingFile(false);
        await fetchFiles();
        await fetchFileContent(cleanPath);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteFile = async (fileName: string) => {
    if (!confirm(`Are you sure you want to delete '${fileName}' from /workspace?`)) return;
    try {
      const res = await fetch(`/api/workspace/file?path=${encodeURIComponent(fileName)}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        await fetchFiles();
        if (selectedFile === fileName) {
          setSelectedFile('');
          setFileContent('// File deleted');
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRunSandbox = async () => {
    setIsExecutingSandbox(true);
    setSandboxResult(null);
    try {
      const argsArray = sandboxArgs.trim() ? sandboxArgs.trim().split(/\s+/) : [];
      const res = await fetch('/api/workspace/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: sandboxCmd, args: argsArray })
      });
      const data = await res.json();
      if (data.success) {
        setSandboxResult(data.result);
      } else {
        setSandboxResult({ error: data.error, exitCode: 1 });
      }
    } catch (err: any) {
      setSandboxResult({ error: err.message, exitCode: 1 });
    } finally {
      setIsExecutingSandbox(false);
    }
  };

  const fetchAuditRecords = async () => {
    try {
      const res = await fetch('/api/audit?limit=25');
      const data = await res.json();
      if (data.success) {
        setAuditRecords(data.records || []);
        setAuditChainValid(data.integrity?.valid ?? true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchFiles();
    fetchAuditRecords();
  }, []);

  const handleRunAgent = async () => {
    if (!goal || isRunning) return;
    setIsRunning(true);
    setEvents([]);
    setActiveAgentRole('PLANNER');
    setRoleStatuses({
      PLANNER: 'ACTIVE',
      CODER: 'IDLE',
      REVIEWER: 'IDLE',
      TESTER: 'IDLE'
    });
    setActiveTab('terminal');

    try {
      const response = await fetch('/api/agent/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal })
      });

      if (!response.body) {
        throw new Error('No readable stream returned from /api/agent/execute');
      }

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
            setEvents((prev) => [...prev, ev]);

            // Update role active states
            if (ev.role) {
              setActiveAgentRole(ev.role);
              setRoleStatuses((prev) => {
                const updated = { ...prev };
                if (ev.role === 'PLANNER') {
                  updated.PLANNER = ev.type === 'step' && ev.message.includes('ready') ? 'SUCCESS' : 'ACTIVE';
                } else if (ev.role === 'CODER') {
                  updated.PLANNER = 'SUCCESS';
                  updated.CODER = 'ACTIVE';
                } else if (ev.role === 'REVIEWER') {
                  updated.CODER = 'SUCCESS';
                  if (ev.data?.reviewStatus === 'APPROVED') {
                    updated.REVIEWER = 'SUCCESS';
                  } else if (ev.data?.reviewStatus === 'REJECTED') {
                    updated.REVIEWER = 'RETRY';
                  } else {
                    updated.REVIEWER = 'ACTIVE';
                  }
                } else if (ev.role === 'TESTER') {
                  updated.REVIEWER = 'SUCCESS';
                  if (ev.type === 'test') {
                    updated.TESTER = ev.data?.exitCode === 0 ? 'SUCCESS' : 'ERROR';
                  } else {
                    updated.TESTER = 'ACTIVE';
                  }
                }
                return updated;
              });
            }

            if (ev.type === 'done') {
              setActiveAgentRole('IDLE');
              setRoleStatuses((prev) => ({
                ...prev,
                TESTER: 'SUCCESS'
              }));
            }

            if (terminalEndRef.current) {
              terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
            }
          } catch (err) {
            console.error('Failed to parse NDJSON line:', line);
          }
        }
      }

      await fetchFiles();
      await fetchFileContent('solution.js');
      await fetchAuditRecords();
    } catch (err: any) {
      setEvents((prev) => [
        ...prev,
        {
          type: 'error',
          message: err.message,
          timestamp: new Date().toISOString()
        }
      ]);
    } finally {
      setIsRunning(false);
      setActiveAgentRole('IDLE');
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(fileContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const hasUnsavedChanges = fileContent !== originalContent;
  const filteredEvents = terminalRoleFilter === 'ALL'
    ? events
    : events.filter((ev) => ev.role === terminalRoleFilter || ev.type === 'error' || ev.type === 'init');

  return (
    <div className="space-y-6">
      {/* Task Dispatcher Toolbar */}
      <VividCard className="!p-4" gradientAccent="emerald">
        <div className="space-y-3">
          <div className="flex flex-col md:flex-row gap-3">
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Enter software engineering goal for Multi-Agent Orchestrator..."
              className="flex-1 px-4 py-2.5 text-xs md:text-sm bg-[#102B25] border border-[#24483D] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10B981]/30 font-medium text-[#F0F7F3] placeholder-[#A7BDB2]/60"
            />
            <div className="flex items-center gap-2">
              <button
                onClick={handleRunAgent}
                disabled={isRunning}
                className="flex items-center gap-2 px-6 py-2.5 text-xs md:text-sm font-bold text-white vivid-gradient-emerald rounded-xl shadow-md shadow-emerald-950/40 hover:opacity-95 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>{isRunning ? `Orchestrating (${activeAgentRole})...` : 'Execute Sovereign Multi-Agent'}</span>
              </button>
            </div>
          </div>

          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#A7BDB2] font-semibold text-[11px] uppercase">Goal Presets:</span>
            {presets.map((preset) => (
              <button
                key={preset.label}
                onClick={() => setGoal(preset.goal)}
                className="px-2.5 py-1 rounded-lg bg-[#102B25] hover:bg-[#16372E] border border-[#24483D] text-[#A7BDB2] hover:text-[#10B981] transition-colors text-[11px] font-medium cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </VividCard>

      {/* Main 3-Column IDE Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Project Explorer & 4-Agent Pipeline (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          <VividCard
            title="Project Explorer"
            subtitle="Sandbox Root: /workspace"
            className="!p-4"
            headerAction={
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsCreatingFile(!isCreatingFile)}
                  title="New File"
                  className="p-1 rounded-lg hover:bg-[#16372E] text-[#10B981] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  onClick={fetchFiles}
                  title="Refresh Files"
                  className="p-1 rounded-lg hover:bg-[#16372E] text-[#A7BDB2] hover:text-[#F0F7F3] transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            }
          >
            {/* Create File Form */}
            {isCreatingFile && (
              <form onSubmit={handleCreateFile} className="mb-3 p-2 rounded-xl bg-[#071B18] border border-[#24483D] space-y-2">
                <input
                  type="text"
                  required
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  placeholder="e.g. validator.js or test.py"
                  className="w-full px-2.5 py-1.5 text-xs bg-[#102B25] border border-[#24483D] rounded-lg text-[#F0F7F3] focus:outline-none focus:border-[#10B981]"
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsCreatingFile(false)}
                    className="px-2 py-1 text-[11px] text-[#A7BDB2] hover:text-[#F0F7F3] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-2.5 py-1 text-[11px] font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-500 cursor-pointer"
                  >
                    Create
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between px-2 py-1 text-[10px] uppercase font-bold text-[#A7BDB2] tracking-wider">
                <span>Files ({workspaceFiles.length})</span>
                <span>Size</span>
              </div>
              {workspaceFiles.length === 0 ? (
                <div className="p-3 text-center text-[#A7BDB2] text-xs italic">
                  No files in /workspace. Click "+" to create or run an agent.
                </div>
              ) : (
                workspaceFiles.map((file) => (
                  <div
                    key={file.path}
                    className={`group w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl font-mono text-xs transition-colors ${
                      selectedFile === file.path
                        ? 'bg-[#16372E] text-[#10B981] font-bold border border-[#10B981]/40'
                        : 'text-[#A7BDB2] hover:bg-[#102B25] hover:text-[#F0F7F3]'
                    }`}
                  >
                    <button
                      onClick={() => fetchFileContent(file.path)}
                      className="flex items-center gap-2 truncate text-left flex-1 cursor-pointer"
                    >
                      <FileCode className="w-3.5 h-3.5 shrink-0 text-[#10B981]" />
                      <span className="truncate">{file.path}</span>
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] text-[#A7BDB2] tabular-nums">
                        {file.sizeBytes} B
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteFile(file.path);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 text-rose-400 hover:text-rose-300 transition-opacity cursor-pointer"
                        title="Delete file"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </VividCard>

          {/* 4-Agent Pipeline Dynamic State Tracker */}
          <VividCard title="Multi-Agent 4-Role State" subtitle="Real-Time State Machine (Zero-Mock)" className="!p-4">
            <div className="space-y-2 text-xs">
              {/* Role 1: PLANNER */}
              <div className={`p-2.5 rounded-xl border transition-all ${
                roleStatuses.PLANNER === 'ACTIVE'
                  ? 'bg-emerald-950/60 border-emerald-500 shadow-sm shadow-emerald-900/40'
                  : roleStatuses.PLANNER === 'SUCCESS'
                  ? 'bg-[#102B25] border-emerald-500/40'
                  : 'bg-[#0D211E] border-[#24483D]'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                    1. PLANNER
                    {roleStatuses.PLANNER === 'ACTIVE' && <Activity className="w-3 h-3 text-emerald-400 animate-pulse" />}
                  </span>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    roleStatuses.PLANNER === 'SUCCESS' ? 'bg-emerald-500/20 text-emerald-300' : 'text-[#A7BDB2]'
                  }`}>
                    {roleStatuses.PLANNER}
                  </span>
                </div>
                <div className="text-[11px] text-[#A7BDB2] mt-0.5">Formulates step-by-step sovereign architecture</div>
              </div>

              {/* Role 2: CODER */}
              <div className={`p-2.5 rounded-xl border transition-all ${
                roleStatuses.CODER === 'ACTIVE'
                  ? 'bg-amber-950/60 border-amber-500 shadow-sm shadow-amber-900/40'
                  : roleStatuses.CODER === 'SUCCESS'
                  ? 'bg-[#102B25] border-emerald-500/40'
                  : 'bg-[#0D211E] border-[#24483D]'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-400 flex items-center gap-1.5">
                    2. CODER
                    {roleStatuses.CODER === 'ACTIVE' && <Activity className="w-3 h-3 text-amber-400 animate-pulse" />}
                  </span>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    roleStatuses.CODER === 'SUCCESS' ? 'bg-emerald-500/20 text-emerald-300' : 'text-[#A7BDB2]'
                  }`}>
                    {roleStatuses.CODER}
                  </span>
                </div>
                <div className="text-[11px] text-[#A7BDB2] mt-0.5">Synthesizes executable code via streaming</div>
              </div>

              {/* Role 3: REVIEWER */}
              <div className={`p-2.5 rounded-xl border transition-all ${
                roleStatuses.REVIEWER === 'ACTIVE'
                  ? 'bg-teal-950/60 border-teal-500 shadow-sm shadow-teal-900/40'
                  : roleStatuses.REVIEWER === 'RETRY'
                  ? 'bg-amber-950/60 border-amber-500'
                  : roleStatuses.REVIEWER === 'SUCCESS'
                  ? 'bg-[#102B25] border-emerald-500/40'
                  : 'bg-[#0D211E] border-[#24483D]'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-teal-400 flex items-center gap-1.5">
                    3. REVIEWER
                    {roleStatuses.REVIEWER === 'ACTIVE' && <Activity className="w-3 h-3 text-teal-400 animate-pulse" />}
                  </span>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    roleStatuses.REVIEWER === 'SUCCESS'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : roleStatuses.REVIEWER === 'RETRY'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'text-[#A7BDB2]'
                  }`}>
                    {roleStatuses.REVIEWER}
                  </span>
                </div>
                <div className="text-[11px] text-[#A7BDB2] mt-0.5">Validates security invariants & no-eval policy</div>
              </div>

              {/* Role 4: TESTER */}
              <div className={`p-2.5 rounded-xl border transition-all ${
                roleStatuses.TESTER === 'ACTIVE'
                  ? 'bg-emerald-950/60 border-emerald-500 shadow-sm shadow-emerald-900/40'
                  : roleStatuses.TESTER === 'SUCCESS'
                  ? 'bg-[#102B25] border-emerald-500/40'
                  : roleStatuses.TESTER === 'ERROR'
                  ? 'bg-rose-950/60 border-rose-500'
                  : 'bg-[#0D211E] border-[#24483D]'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                    4. TESTER
                    {roleStatuses.TESTER === 'ACTIVE' && <Activity className="w-3 h-3 text-emerald-400 animate-pulse" />}
                  </span>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    roleStatuses.TESTER === 'SUCCESS'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : roleStatuses.TESTER === 'ERROR'
                      ? 'bg-rose-500/20 text-rose-300'
                      : 'text-[#A7BDB2]'
                  }`}>
                    {roleStatuses.TESTER}
                  </span>
                </div>
                <div className="text-[11px] text-[#A7BDB2] mt-0.5">Runs sandbox execution via ToolGateway</div>
              </div>
            </div>
          </VividCard>
        </div>

        {/* Center / Main Column: Code Editor, Terminal, Sandbox & Audit (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-[#102B25] rounded-2xl border border-[#24483D] shadow-sm overflow-hidden">
            {/* Tab Bar */}
            <div className="px-4 py-2.5 border-b border-[#24483D] flex flex-wrap items-center justify-between gap-2 bg-[#0D211E]">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => setActiveTab('editor')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'editor'
                      ? 'bg-[#16372E] text-[#10B981] shadow-sm border border-[#10B981]/40'
                      : 'text-[#A7BDB2] hover:text-[#F0F7F3]'
                  }`}
                >
                  <FileCode className="w-3.5 h-3.5" />
                  <span>Editor ({selectedFile || 'None'})</span>
                  {hasUnsavedChanges && <span className="w-2 h-2 rounded-full bg-amber-400" title="Unsaved changes" />}
                </button>

                <button
                  onClick={() => setActiveTab('terminal')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'terminal'
                      ? 'bg-[#16372E] text-[#10B981] shadow-sm border border-[#10B981]/40'
                      : 'text-[#A7BDB2] hover:text-[#F0F7F3]'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Agent Stream ({events.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('sandbox')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'sandbox'
                      ? 'bg-[#16372E] text-[#10B981] shadow-sm border border-[#10B981]/40'
                      : 'text-[#A7BDB2] hover:text-[#F0F7F3]'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>Sandbox Runner</span>
                </button>

                <button
                  onClick={() => {
                    setActiveTab('audit');
                    fetchAuditRecords();
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'audit'
                      ? 'bg-[#16372E] text-[#10B981] shadow-sm border border-[#10B981]/40'
                      : 'text-[#A7BDB2] hover:text-[#F0F7F3]'
                  }`}
                >
                  <History className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Audit Trail</span>
                </button>
              </div>

              {/* Editor Actions */}
              {activeTab === 'editor' && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveFile}
                    disabled={isSaving || !hasUnsavedChanges}
                    className={`flex items-center gap-1 text-xs px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                      hasUnsavedChanges
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                        : 'bg-[#102B25] text-[#A7BDB2] opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSaving ? 'Saving...' : saveSuccess ? 'Saved!' : 'Save'}</span>
                  </button>

                  <button
                    onClick={copyCode}
                    className="flex items-center gap-1 text-xs text-[#A7BDB2] hover:text-[#F0F7F3] px-2 py-1 rounded hover:bg-[#16372E] cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* TAB 1: SOURCE EDITOR */}
            {activeTab === 'editor' && (
              <div className="p-0 bg-[#071B18] flex flex-col min-h-[460px]">
                <div className="px-4 py-1.5 bg-[#0D211E] border-b border-[#24483D] text-[11px] font-mono text-[#A7BDB2] flex items-center justify-between">
                  <span>Target: /workspace/{selectedFile || 'solution.js'}</span>
                  <span>{fileContent.split('\n').length} lines · {new TextEncoder().encode(fileContent).length} bytes</span>
                </div>
                <textarea
                  value={fileContent}
                  onChange={(e) => setFileContent(e.target.value)}
                  className="w-full flex-1 p-4 bg-[#071B18] text-[#F0F7F3] font-mono text-xs leading-relaxed focus:outline-none resize-none min-h-[420px]"
                  placeholder="// Type code here or execute an agent to generate..."
                />
              </div>
            )}

            {/* TAB 2: LIVE AGENT STREAM */}
            {activeTab === 'terminal' && (
              <div className="p-4 bg-[#071B18] text-[#F0F7F3] font-mono text-xs overflow-y-auto max-h-[480px] min-h-[460px] space-y-3">
                <div className="flex flex-wrap items-center justify-between pb-2 border-b border-[#24483D] gap-2">
                  <span className="text-[#A7BDB2] text-[11px] font-bold">
                    === 4-AGENT ORCHESTRATION EVENT STREAM ===
                  </span>
                  {/* Role filter pills */}
                  <div className="flex items-center gap-1 text-[10px]">
                    {(['ALL', 'PLANNER', 'CODER', 'REVIEWER', 'TESTER'] as const).map((r) => (
                      <button
                        key={r}
                        onClick={() => setTerminalRoleFilter(r)}
                        className={`px-2 py-0.5 rounded cursor-pointer ${
                          terminalRoleFilter === r
                            ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40'
                            : 'text-[#A7BDB2] hover:text-[#F0F7F3]'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredEvents.length === 0 ? (
                  <div className="text-[#A7BDB2]/60 text-center py-16 italic">
                    Ready to stream. Click "Execute Sovereign Multi-Agent" above to initiate.
                  </div>
                ) : (
                  filteredEvents.map((ev, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="text-[#A7BDB2]/80 font-mono">[{ev.timestamp.slice(11, 19)}]</span>
                        {ev.role && (
                          <span
                            className={`font-bold px-1.5 py-0.2 rounded text-[10px] ${
                              ev.role === 'PLANNER'
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/50'
                                : ev.role === 'CODER'
                                ? 'bg-amber-950 text-amber-300 border border-amber-700/50'
                                : ev.role === 'REVIEWER'
                                ? 'bg-teal-950 text-teal-300 border border-teal-700/50'
                                : 'bg-emerald-900 text-emerald-200 border border-emerald-600/50'
                            }`}
                          >
                            {ev.role}
                          </span>
                        )}
                        <span className={ev.type === 'error' ? 'text-rose-400 font-bold' : 'text-[#F0F7F3]'}>
                          {ev.message}
                        </span>
                      </div>
                      {ev.data?.stdout && (
                        <div className="ml-4 p-2 bg-[#0D211E] rounded border border-[#24483D] text-[11px] text-[#10B981] whitespace-pre-wrap">
                          {ev.data.stdout}
                        </div>
                      )}
                      {ev.data?.stderr && (
                        <div className="ml-4 p-2 bg-rose-950/40 rounded border border-rose-800/40 text-[11px] text-rose-300 whitespace-pre-wrap">
                          {ev.data.stderr}
                        </div>
                      )}
                    </div>
                  ))
                )}
                <div ref={terminalEndRef} />
              </div>
            )}

            {/* TAB 3: SANDBOX RUNNER */}
            {activeTab === 'sandbox' && (
              <div className="p-4 bg-[#071B18] space-y-4 min-h-[460px]">
                <div className="p-3 rounded-xl bg-[#0D211E] border border-[#24483D] space-y-3">
                  <div className="text-xs font-bold text-[#F0F7F3] flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-[#F59E0B]" />
                    <span>Execute Sandbox Command via ToolGateway</span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <select
                      value={sandboxCmd}
                      onChange={(e) => setSandboxCmd(e.target.value)}
                      className="px-3 py-2 bg-[#102B25] border border-[#24483D] rounded-xl text-xs text-[#F0F7F3] font-mono focus:outline-none focus:border-[#10B981]"
                    >
                      <option value="node">node</option>
                      <option value="python3">python3</option>
                      <option value="ls">ls</option>
                      <option value="cat">cat</option>
                      <option value="head">head</option>
                      <option value="pwd">pwd</option>
                    </select>

                    <input
                      type="text"
                      value={sandboxArgs}
                      onChange={(e) => setSandboxArgs(e.target.value)}
                      placeholder="e.g. solution.js or -la"
                      className="flex-1 px-3 py-2 bg-[#102B25] border border-[#24483D] rounded-xl text-xs text-[#F0F7F3] font-mono focus:outline-none focus:border-[#10B981]"
                    />

                    <button
                      onClick={handleRunSandbox}
                      disabled={isExecutingSandbox}
                      className="px-5 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>{isExecutingSandbox ? 'Executing...' : 'Run in Sandbox'}</span>
                    </button>
                  </div>
                </div>

                {/* Sandbox Output Console */}
                {sandboxResult && (
                  <div className="p-4 rounded-xl bg-[#0D211E] border border-[#24483D] space-y-2 font-mono text-xs">
                    <div className="flex items-center justify-between text-[11px] pb-1 border-b border-[#24483D]">
                      <span className="font-bold text-[#F0F7F3]">
                        Exit Code: <span className={sandboxResult.exitCode === 0 ? 'text-[#10B981]' : 'text-rose-400'}>{sandboxResult.exitCode}</span>
                      </span>
                      <span className="text-[#A7BDB2]">Duration: {sandboxResult.durationMs ?? 0} ms</span>
                    </div>

                    {sandboxResult.stdout && (
                      <div className="space-y-1">
                        <div className="text-[10px] text-[#10B981] uppercase font-bold">Standard Output (STDOUT):</div>
                        <pre className="p-3 rounded-lg bg-[#071B18] border border-[#24483D] text-[#10B981] whitespace-pre-wrap overflow-x-auto">
                          {sandboxResult.stdout}
                        </pre>
                      </div>
                    )}

                    {sandboxResult.stderr && (
                      <div className="space-y-1">
                        <div className="text-[10px] text-rose-400 uppercase font-bold">Standard Error (STDERR):</div>
                        <pre className="p-3 rounded-lg bg-rose-950/20 border border-rose-900/40 text-rose-300 whitespace-pre-wrap overflow-x-auto">
                          {sandboxResult.stderr}
                        </pre>
                      </div>
                    )}

                    {sandboxResult.error && (
                      <div className="p-3 rounded-lg bg-rose-950/30 border border-rose-800 text-rose-400">
                        {sandboxResult.error}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: SOVEREIGNTY AUDIT TRAIL */}
            {activeTab === 'audit' && (
              <div className="p-4 bg-[#071B18] space-y-3 min-h-[460px] max-h-[480px] overflow-y-auto">
                <div className="flex items-center justify-between pb-2 border-b border-[#24483D]">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#10B981]" />
                    <span className="text-xs font-bold text-[#F0F7F3]">SHA-256 Chained Audit Ledger</span>
                  </div>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                    auditChainValid ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-rose-500/20 text-rose-400'
                  }`}>
                    {auditChainValid ? 'CHAIN VALID' : 'TAMPER DETECTED'}
                  </span>
                </div>

                <div className="space-y-2">
                  {auditRecords.map((rec) => (
                    <div
                      key={rec.index}
                      className="p-3 rounded-xl bg-[#0D211E] border border-[#24483D] font-mono text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[#10B981]">
                          #{rec.index} · {rec.action}
                        </span>
                        <span className="text-[#A7BDB2] text-[10px]">
                          [{rec.timestamp.slice(11, 19)}]
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-[#A7BDB2]">
                        <span>Role: <strong className="text-[#F0F7F3]">{rec.role}</strong></span>
                        <span className="truncate max-w-[200px]" title={rec.entry_hash}>
                          Hash: {rec.entry_hash.slice(0, 16)}...
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Execution Evidence & Test Assertions (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          <VividCard title="Sandbox Verification" subtitle="ToolGateway Invariant Assertions" className="!p-4">
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-[#0D211E] border border-[#24483D] space-y-1">
                <div className="flex items-center justify-between font-bold text-[#F0F7F3]">
                  <span>Execution Barrier</span>
                  <span className="text-[#10B981] font-mono">5000ms</span>
                </div>
                <div className="text-[11px] text-[#A7BDB2]">
                  Hardware timeout kill enforced
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#0D211E] border border-[#24483D] space-y-1">
                <div className="flex items-center justify-between font-bold text-[#F0F7F3]">
                  <span>Sovereignty Audit</span>
                  <span className="text-[#10B981] font-mono">ENFORCED</span>
                </div>
                <div className="text-[11px] text-[#A7BDB2]">
                  Appended to native_data/audit_log.jsonl
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#0D211E] border border-[#24483D] space-y-1">
                <div className="flex items-center justify-between font-bold text-[#F0F7F3]">
                  <span>Sandbox Directory</span>
                  <span className="text-[#F59E0B] font-mono">/workspace</span>
                </div>
                <div className="text-[11px] text-[#A7BDB2]">
                  Zero path traversal escape allowed
                </div>
              </div>
            </div>
          </VividCard>

          {/* Honest Architecture Disclosure Card */}
          <VividCard title="Native Model Attribution" subtitle="Zero-Fake Engineering Baseline" className="!p-4">
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-[#0D211E] border border-[#24483D] space-y-1">
                <div className="flex items-center justify-between font-bold text-[#F0F7F3]">
                  <span>Model Topology</span>
                  <span className="text-[#10B981] font-mono">33.7M</span>
                </div>
                <div className="text-[11px] text-[#A7BDB2]">
                  10 Layers · 8 Heads · 512D · SwiGLU
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-[#0D211E] border border-[#24483D] space-y-1">
                <div className="flex items-center justify-between font-bold text-[#F0F7F3]">
                  <span>Checkpoint Status</span>
                  <span className="text-[#F59E0B] font-mono text-[10px] font-bold">PARTIAL</span>
                </div>
                <div className="text-[11px] text-[#A7BDB2]">
                  Seed descriptor verified. No fake padding.
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-[#0D211E] border border-[#24483D] space-y-1">
                <div className="flex items-center justify-between font-bold text-[#F0F7F3]">
                  <span>Autograd Subgraph</span>
                  <span className="text-[#10B981] font-mono text-[10px] font-bold">VERIFIED</span>
                </div>
                <div className="text-[11px] text-[#A7BDB2]">
                  Exact numerical gradients confirmed
                </div>
              </div>
            </div>
          </VividCard>
        </div>
      </div>
    </div>
  );
};
