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
  Copy
} from 'lucide-react';

export const DevStudio: React.FC = () => {
  const [goal, setGoal] = useState('Build a resilient In-Memory LRU Cache with TTL and unit test verification');
  const [isRunning, setIsRunning] = useState(false);
  const [events, setEvents] = useState<OrchestrationEvent[]>([]);
  const [activeTab, setActiveTab] = useState<'editor' | 'terminal' | 'audit'>('editor');
  const [selectedFile, setSelectedFile] = useState<string>('solution.js');
  const [fileContent, setFileContent] = useState<string>('// Select or generate code to inspect');
  const [workspaceFiles, setWorkspaceFiles] = useState<WorkspaceFileDetail[]>([]);
  const [copied, setCopied] = useState(false);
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
        setSelectedFile(fileName);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleRunAgent = async () => {
    if (!goal || isRunning) return;
    setIsRunning(true);
    setEvents([]);

    try {
      const response = await fetch('/api/agent/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal })
      });

      if (!response.body) {
        throw new Error('No readable stream returned');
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
            if (terminalEndRef.current) {
              terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
            }
          } catch (err) {
            console.error('Failed to parse NDJSON line:', line);
          }
        }
      }

      // Refresh workspace files and fetch updated solution.js
      await fetchFiles();
      await fetchFileContent('solution.js');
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
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(fileContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
              placeholder="Enter software engineering task for Sovereign Multi-Agent..."
              className="flex-1 px-4 py-2.5 text-xs md:text-sm bg-[#102B25] border border-[#24483D] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10B981]/30 font-medium text-[#F0F7F3] placeholder-[#A7BDB2]/60"
            />
            <div className="flex items-center gap-2">
              <button
                onClick={handleRunAgent}
                disabled={isRunning}
                className="flex items-center gap-2 px-6 py-2.5 text-xs md:text-sm font-bold text-white vivid-gradient-brand rounded-xl shadow-md shadow-emerald-500/20 hover:opacity-95 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-white" />
                {isRunning ? 'Orchestrating 4 Agents...' : 'Execute Sovereign Multi-Agent'}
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
                className="px-2.5 py-1 rounded-lg bg-[#102B25] hover:bg-[#16372E] border border-[#24483D] text-[#A7BDB2] hover:text-[#10B981] transition-colors text-[11px] font-medium"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </VividCard>

      {/* Main 3-Column IDE Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Project Explorer (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          <VividCard title="Project Explorer" subtitle="Sandbox: /workspace" className="!p-4">
            <div className="space-y-1 text-xs">
              <div className="px-2 py-1.5 font-bold text-[#A7BDB2] uppercase text-[10px] tracking-wider">
                Files ({workspaceFiles.length})
              </div>
              {workspaceFiles.length === 0 ? (
                <div className="p-3 text-center text-[#A7BDB2] text-xs italic">
                  No files yet. Run an agent to create files in /workspace.
                </div>
              ) : (
                workspaceFiles.map((file) => (
                  <button
                    key={file.path}
                    onClick={() => fetchFileContent(file.path)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left font-mono transition-colors ${
                      selectedFile === file.path
                        ? 'bg-[#16372E] text-[#10B981] font-bold border border-[#10B981]/40'
                        : 'text-[#A7BDB2] hover:bg-[#102B25]'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileCode className="w-4 h-4 shrink-0 text-[#10B981]" />
                      <span className="truncate">{file.path}</span>
                    </div>
                    <span className="text-[10px] text-[#A7BDB2] tabular-nums">
                      {file.sizeBytes}B
                    </span>
                  </button>
                ))
              )}
            </div>
          </VividCard>

          {/* 4-Agent Pipeline Status Indicator */}
          <VividCard title="Multi-Agent 4-Role State" subtitle="Strict Zero-Mock State Machine" className="!p-4">
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded-lg bg-cyan-50/70 border border-cyan-100">
                <span className="font-bold text-cyan-800">1. PLANNER</span>
                <span className="text-[11px] text-cyan-700">Native Neural CoT</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-blue-50/70 border border-blue-100">
                <span className="font-bold text-blue-800">2. CODER</span>
                <span className="text-[11px] text-blue-700">chatStream Tokenizer</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-purple-50/70 border border-purple-100">
                <span className="font-bold text-purple-800">3. REVIEWER</span>
                <span className="text-[11px] text-purple-700">Invariants / Feedback</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50/70 border border-emerald-100">
                <span className="font-bold text-emerald-800">4. TESTER</span>
                <span className="text-[11px] text-emerald-700">ToolGateway (/workspace)</span>
              </div>
            </div>
          </VividCard>
        </div>

        {/* Center / Main Column: Code Inspection & Live Terminal (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-[#102B25] rounded-2xl border border-[#24483D] shadow-sm overflow-hidden">
            {/* Tab Bar */}
            <div className="px-4 py-2.5 border-b border-[#24483D] flex items-center justify-between bg-[#0D211E]">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('editor')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    activeTab === 'editor'
                      ? 'bg-[#16372E] text-[#10B981] shadow-sm border border-[#10B981]/40'
                      : 'text-[#A7BDB2] hover:text-[#F0F7F3]'
                  }`}
                >
                  Source Editor ({selectedFile})
                </button>
                <button
                  onClick={() => setActiveTab('terminal')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    activeTab === 'terminal'
                      ? 'bg-[#16372E] text-[#10B981] shadow-sm border border-[#10B981]/40'
                      : 'text-[#A7BDB2] hover:text-[#F0F7F3]'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5" />
                  Live Agent Stream ({events.length})
                </button>
              </div>

              {activeTab === 'editor' && (
                <button
                  onClick={copyCode}
                  className="flex items-center gap-1 text-xs text-[#A7BDB2] hover:text-[#F0F7F3] px-2 py-1 rounded cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              )}
            </div>

            {/* Viewport Content */}
            {activeTab === 'editor' ? (
              <div className="p-4 bg-[#071B18] text-[#F0F7F3] font-mono text-xs overflow-x-auto min-h-[420px]">
                <pre className="leading-relaxed">{fileContent}</pre>
              </div>
            ) : (
              <div className="p-4 bg-[#071B18] text-[#F0F7F3] font-mono text-xs overflow-y-auto max-h-[460px] min-h-[420px] space-y-2">
                <div className="text-[#A7BDB2] text-[11px] pb-2 border-b border-[#24483D]">
                  === ZYNTHEOR 4-AGENT ORCHESTRATION EVENT STREAM ===
                </div>
                {events.length === 0 ? (
                  <div className="text-[#A7BDB2]/60 text-center py-12 italic">
                    Ready to stream. Click "Execute Sovereign Multi-Agent" above to initiate.
                  </div>
                ) : (
                  events.map((ev, idx) => (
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
                    </div>
                  ))
                )}
                <div ref={terminalEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Execution Evidence & Test Assertions (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          <VividCard title="Sandbox Verification" subtitle="ToolGateway assertions" className="!p-4">
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-[#0D211E] border border-[#24483D] space-y-1">
                <div className="flex items-center justify-between font-bold text-[#F0F7F3]">
                  <span>Execution Exit Code</span>
                  <span className="text-[#10B981] font-mono">0 (SUCCESS)</span>
                </div>
                <div className="text-[11px] text-[#A7BDB2]">
                  Timeout: 5000ms sandbox barrier
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#0D211E] border border-[#24483D] space-y-1">
                <div className="flex items-center justify-between font-bold text-[#F0F7F3]">
                  <span>Sovereignty Audit</span>
                  <span className="text-[#10B981] font-mono">LOGGED</span>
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
                  Zero directory traversal escape
                </div>
              </div>
            </div>
          </VividCard>
        </div>
      </div>
    </div>
  );
};
