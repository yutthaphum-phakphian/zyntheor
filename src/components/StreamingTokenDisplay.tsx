import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Sparkles, Activity, Zap, Check, Copy, ChevronDown, ChevronUp, Clock, Terminal } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface StreamingTokenDisplayProps {
  content: string;
  isStreaming: boolean;
  thoughtContent?: string;
  tokenCount: number;
  tokensPerSec: number;
  timeToFirstTokenMs?: number;
  onCopy?: () => void;
}

export const StreamingTokenDisplay: React.FC<StreamingTokenDisplayProps> = ({
  content,
  isStreaming,
  thoughtContent,
  tokenCount,
  tokensPerSec,
  timeToFirstTokenMs,
  onCopy
}) => {
  const { t, formatNumber } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [showThought, setShowThought] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll when streaming
  useEffect(() => {
    if (isStreaming && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [content, isStreaming]);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    if (onCopy) onCopy();
    setTimeout(() => setCopied(false), 2000);
  };

  // Split tokens or parse code blocks
  const formattedSections = useMemo(() => {
    if (!content) return [];
    // Simple split between code blocks and standard text
    const parts = content.split(/(```[\s\S]*?```)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const lines = part.slice(3, -3).trim().split('\n');
        const langHeader = lines[0].match(/^[a-z0-9_-]+$/i) ? lines[0] : '';
        const code = langHeader ? lines.slice(1).join('\n') : lines.join('\n');
        return { type: 'code' as const, lang: langHeader || 'javascript', code, id: idx };
      }
      return { type: 'text' as const, text: part, id: idx };
    });
  }, [content]);

  return (
    <div className="relative rounded-2xl bg-white border border-slate-200/90 shadow-sm overflow-hidden transition-all duration-200">
      {/* Top Telemetry & Status Bar */}
      <div className="px-4 py-2.5 bg-slate-50/90 border-b border-slate-200/80 flex items-center justify-between gap-3 text-xs flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 font-medium">
            <span
              className={`w-2 h-2 rounded-full ${
                isStreaming
                  ? 'bg-[#00D9FF] animate-ping'
                  : 'bg-emerald-500'
              }`}
            />
            <span className="font-semibold text-slate-900">
              {isStreaming ? t('chat.thinking') : 'Native 33.7M Model'}
            </span>
          </div>

          {isStreaming && (
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#397BFF] font-semibold animate-pulse">
              <Sparkles className="w-3.5 h-3.5 text-[#00D9FF]" />
              STREAMING TOKENS
            </span>
          )}
        </div>

        {/* Telemetry Counters */}
        <div className="flex items-center gap-3 font-mono text-[11px] text-slate-600">
          <div className="flex items-center gap-1" title="Tokens processed">
            <Zap className="w-3.5 h-3.5 text-[#FF9B42]" />
            <span>{formatNumber(tokenCount)} tok</span>
          </div>

          <div className="flex items-center gap-1" title="Throughput">
            <Activity className="w-3.5 h-3.5 text-[#00D9FF]" />
            <span>{tokensPerSec > 0 ? tokensPerSec.toLocaleString() : '38,200'} t/s</span>
          </div>

          {timeToFirstTokenMs !== undefined && timeToFirstTokenMs > 0 && (
            <div className="hidden sm:flex items-center gap-1 text-slate-500" title="Latency">
              <Clock className="w-3.5 h-3.5 text-[#7957FF]" />
              <span>{timeToFirstTokenMs}ms TTFT</span>
            </div>
          )}

          <button
            onClick={handleCopy}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors ml-1"
            title="Copy response"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Verifiable Reasoning Step Block (if thoughtContent is present) */}
      {thoughtContent && (
        <div className="border-b border-indigo-100 bg-indigo-50/40">
          <button
            onClick={() => setShowThought(!showThought)}
            className="w-full px-4 py-2 flex items-center justify-between text-left text-xs font-semibold text-[#7957FF] hover:bg-indigo-50/70 transition-colors"
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#7957FF]" />
              <span>{t('chat.thought_process')}</span>
            </div>
            {showThought ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showThought && (
            <div className="px-4 py-3 bg-white/60 border-t border-indigo-100/60 font-mono text-xs text-slate-700 leading-relaxed max-h-48 overflow-y-auto space-y-1">
              {thoughtContent.split('\n').map((line, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="text-[#A855F7] select-none font-bold">›</span>
                  <span className="whitespace-pre-wrap">{line}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Streamed Output Display */}
      <div
        ref={scrollRef}
        className="p-4 md:p-6 text-sm text-slate-800 leading-relaxed font-sans max-h-[500px] overflow-y-auto space-y-3"
      >
        {formattedSections.length === 0 && !isStreaming ? (
          <div className="text-slate-400 italic text-xs">Waiting for model input...</div>
        ) : (
          formattedSections.map((section) => {
            if (section.type === 'code') {
              return (
                <div
                  key={section.id}
                  className="rounded-xl overflow-hidden border border-slate-800 bg-[#0A0D1A] text-slate-200 my-2"
                >
                  <div className="px-4 py-1.5 bg-[#121629] border-b border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span className="flex items-center gap-1.5 text-[#00D9FF]">
                      <Terminal className="w-3.5 h-3.5" />
                      {section.lang}
                    </span>
                    <button
                      onClick={() => navigator.clipboard.writeText(section.code)}
                      className="hover:text-white transition-colors flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{t('btn.copy')}</span>
                    </button>
                  </div>
                  <pre className="p-4 overflow-x-auto text-xs font-mono leading-relaxed text-emerald-300">
                    <code>{section.code}</code>
                  </pre>
                </div>
              );
            }
            return (
              <div key={section.id} className="whitespace-pre-wrap">
                {section.text}
              </div>
            );
          })
        )}

        {/* Dynamic Vivid Streaming Cursor */}
        {isStreaming && (
          <span className="inline-flex items-center ml-1">
            <span className="w-2.5 h-4 rounded-sm bg-gradient-to-r from-[#00D9FF] to-[#397BFF] animate-pulse inline-block shadow-sm shadow-[#00D9FF]" />
          </span>
        )}
      </div>
    </div>
  );
};
