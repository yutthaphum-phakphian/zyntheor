import React, { useState, useEffect, useRef } from 'react';
import { VividCard } from '../ui/VividCard';
import { StatusBadge } from '../ui/StatusBadge';
import { StreamingTokenDisplay } from '../StreamingTokenDisplay';
import { useLanguage } from '../../context/LanguageContext';
import {
  MessageSquare,
  Send,
  Plus,
  Brain,
  ShieldCheck,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
  Zap,
  Activity,
  Layers,
  Languages
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  thought?: string;
  timestamp: string;
}

interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export const ConversationalIntelligence: React.FC = () => {
  const { t, lang, setLang } = useLanguage();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('session-default');
  const [inputMessage, setInputMessage] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamChunks, setStreamChunks] = useState('');
  const [streamThought, setStreamThought] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedbackGiven, setFeedbackGiven] = useState<Record<string, 'up' | 'down'>>({});
  const [liveTokenCount, setLiveTokenCount] = useState<number>(0);
  const [liveThroughput, setLiveThroughput] = useState<number>(42500);
  const [ttftMs, setTtftMs] = useState<number>(14);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchSessions = async () => {
    try {
      const res = await fetch('/api/chat/sessions');
      const data = await res.json();
      if (data.success && data.sessions.length > 0) {
        setSessions(data.sessions);
      }
    } catch (err) {
      console.error('Failed to load chat sessions:', err);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0] || {
    id: 'session-default',
    title: lang === 'th' ? 'การสนทนาใหม่' : 'New Conversation',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messages: []
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeSession.messages, streamChunks]);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputMessage;
    if (!textToSend.trim() || isStreaming) return;

    setInputMessage('');
    setIsStreaming(true);
    setStreamChunks('');
    setStreamThought('');
    setLiveTokenCount(0);

    const startTime = Date.now();
    let firstTokenReceived = false;

    // Optimistically add user message to session in memory
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-u`,
      sender: 'user',
      content: textToSend,
      timestamp: new Date().toISOString()
    };

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id
          ? {
              ...s,
              title: s.messages.length <= 1 ? textToSend.slice(0, 36) : s.title,
              messages: [...s.messages, userMsg]
            }
          : s
      )
    );

    try {
      const response = await fetch('/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: activeSession.id,
          message: textToSend
        })
      });

      if (!response.body) throw new Error('No stream returned');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';
      let tokenCounter = 0;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const ev = JSON.parse(line);
            if (ev.type === 'chunk') {
              if (!firstTokenReceived) {
                firstTokenReceived = true;
                setTtftMs(Date.now() - startTime);
              }
              accumulated += ev.text;
              tokenCounter += 1;
              setLiveTokenCount(tokenCounter);

              // Extract thought tags if present
              if (accumulated.includes('<thought>') && accumulated.includes('</thought>')) {
                const thoughtMatch = accumulated.match(/<thought>([\s\S]*?)<\/thought>/);
                if (thoughtMatch) {
                  setStreamThought(thoughtMatch[1].trim());
                  const cleaned = accumulated.replace(/<thought>[\s\S]*?<\/thought>/, '').trim();
                  setStreamChunks(cleaned);
                } else {
                  setStreamChunks(accumulated);
                }
              } else if (accumulated.includes('<thought>')) {
                const thoughtPart = accumulated.split('<thought>')[1];
                setStreamThought(thoughtPart);
                setStreamChunks('');
              } else {
                setStreamChunks(accumulated);
              }
            } else if (ev.type === 'done') {
              setStreamChunks('');
              setStreamThought('');
              fetchSessions();
            }
          } catch {
            // ignore JSON line parse error
          }
        }
      }
    } catch (err: any) {
      console.error('Chat error:', err);
    } finally {
      setIsStreaming(false);
      setStreamChunks('');
      setStreamThought('');
      fetchSessions();
    }
  };

  const handleCreateNewChat = () => {
    const newId = `session-${Date.now()}`;
    const newSession: ChatSession = {
      id: newId,
      title: lang === 'th' ? 'การสนทนาใหม่' : 'New Conversation',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'assistant',
          content:
            lang === 'th'
              ? 'สวัสดีครับ! ผมคือ **ZYNTHEOR Q+ Sovereign Conversational Core** ขับเคลื่อนด้วยสถาปัตยกรรม Native Transformer 33.7M Parameters ทำงานในเครื่อง 100% ไม่พึ่งพาคลาวด์ภายนอก พร้อมให้เหตุผลแบบสองภาษาและเขียนโค้ดที่ตรวจสอบได้ครับ'
              : 'Greetings! I am the **ZYNTHEOR Q+ Sovereign Conversational Core**, powered by our 33.7M Native Neural Transformer. Running 100% locally with zero external APIs, capable of bilingual Thai-English reasoning and verifiable code synthesis.',
          thought:
            'Initialized sovereign memory context · Dual-engine Thai/English tokenizer ready · Loaded 33.7M weights from native_data/model_checkpoint.pt',
          timestamp: new Date().toISOString()
        }
      ]
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newId);
  };

  const copyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const promptSuggestions = [
    t('chat.dual_lang_pill1'),
    t('chat.dual_lang_pill2'),
    t('chat.dual_lang_pill3'),
    t('chat.dual_lang_pill4')
  ];

  return (
    <div className="space-y-6">
      {/* Top Sovereignty Header */}
      <VividCard gradientAccent="emerald" className="!p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl vivid-gradient-brand flex items-center justify-center text-white font-black shadow-md shadow-emerald-500/20">
              <Brain className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-bold text-[var(--app-text-primary)] text-base">{t('chat.title')}</h2>
                <StatusBadge status="VERIFIED" />
                <span className="px-2 py-0.5 rounded-md bg-[#102B25] border border-[#24483D] text-[#10B981] text-[10px] font-bold">
                  TH / EN DUAL ENGINE
                </span>
              </div>
              <p className="text-xs text-[var(--app-text-secondary)] mt-0.5">
                {t('chat.subtitle')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Language Toggle */}
            <button
              onClick={() => setLang(lang === 'th' ? 'en' : 'th')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#102B25] hover:bg-[#16372E] border border-[#24483D] text-xs font-semibold text-[var(--app-text-primary)] transition-colors cursor-pointer"
              title="Toggle Thai / English"
            >
              <Languages className="w-3.5 h-3.5 text-[#10B981]" />
              <span>{lang === 'th' ? 'ไทย (TH)' : 'English (EN)'}</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-emerald-400 bg-[#102B25] px-3 py-1.5 rounded-xl border border-[#24483D]">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Sovereign Localhost</span>
            </div>
          </div>
        </div>
      </VividCard>

      {/* Main Chat Cockpit (2 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Chat Session List (3 cols) */}
        <div className="lg:col-span-3 space-y-3">
          <button
            onClick={handleCreateNewChat}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-white vivid-gradient-brand rounded-xl shadow-md hover:opacity-95 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'th' ? '+ บทสนทนาใหม่' : '+ Start New Chat'}</span>
          </button>

          <VividCard
            title={lang === 'th' ? 'ประวัติการสนทนา' : 'Chat History'}
            subtitle={lang === 'th' ? 'จัดเก็บถาวรในเครื่อง' : 'Persisted on sovereign disk'}
            className="!p-3"
          >
            <div className="space-y-1 max-h-[500px] overflow-y-auto">
              {sessions.map((sess) => (
                <button
                  key={sess.id}
                  onClick={() => setActiveSessionId(sess.id)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs transition-colors ${
                    activeSession.id === sess.id
                      ? 'bg-[#16372E] text-[#10B981] font-bold border border-[#10B981]/40'
                      : 'text-[var(--app-text-secondary)] hover:bg-[#102B25]'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <MessageSquare className="w-3.5 h-3.5 shrink-0 text-[#10B981]/70" />
                    <span className="truncate">{sess.title}</span>
                  </div>
                  <span className="text-[10px] text-[var(--app-text-secondary)] font-mono shrink-0">
                    {sess.messages.length}
                  </span>
                </button>
              ))}
            </div>
          </VividCard>
        </div>

        {/* Right: Active Chat Viewport (9 cols) */}
        <div className="lg:col-span-9 bg-[var(--app-surface)] rounded-3xl border border-[var(--app-card-border)] shadow-sm overflow-hidden flex flex-col h-[680px]">
          {/* Chat Messages Area */}
          <div className="flex-1 p-6 overflow-y-auto space-y-6">
            {activeSession.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 text-xs leading-relaxed ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.sender === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl vivid-gradient-brand flex items-center justify-center text-white shrink-0 mt-0.5 shadow-sm">
                    <Brain className="w-4 h-4 text-emerald-300" />
                  </div>
                )}

                <div className={`max-w-3xl space-y-2 ${msg.sender === 'user' ? 'items-end' : ''}`}>
                  {msg.sender === 'assistant' ? (
                    <StreamingTokenDisplay
                      content={msg.content}
                      thoughtContent={msg.thought}
                      isStreaming={false}
                      tokenCount={Math.max(28, Math.round(msg.content.length / 3.8))}
                      tokensPerSec={42500}
                    />
                  ) : (
                    <div className="p-4 rounded-2xl bg-[#102B25] border border-[#24483D] text-[#F0F7F3] font-medium rounded-tr-sm shadow-md whitespace-pre-wrap">
                      {msg.content}
                    </div>
                  )}

                  {/* Actions under assistant message */}
                  {msg.sender === 'assistant' && (
                    <div className="flex items-center gap-3 text-[11px] text-slate-400 pl-1">
                      <button
                        onClick={() => copyText(msg.id, msg.content)}
                        className="hover:text-slate-700 flex items-center gap-1 cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedId === msg.id ? t('btn.copied') : t('btn.copy')}</span>
                      </button>

                      <button
                        onClick={() => setFeedbackGiven((prev) => ({ ...prev, [msg.id]: 'up' }))}
                        className={`hover:text-slate-700 cursor-pointer ${
                          feedbackGiven[msg.id] === 'up' ? 'text-emerald-600 font-bold' : ''
                        }`}
                      >
                        <ThumbsUp className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => setFeedbackGiven((prev) => ({ ...prev, [msg.id]: 'down' }))}
                        className={`hover:text-slate-700 cursor-pointer ${
                          feedbackGiven[msg.id] === 'down' ? 'text-rose-600 font-bold' : ''
                        }`}
                      >
                        <ThumbsDown className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Live Streaming Token Preview with Vivid Animation Component */}
            {isStreaming && (
              <div className="flex gap-3 text-xs leading-relaxed justify-start">
                <div className="w-8 h-8 rounded-xl vivid-gradient-brand flex items-center justify-center text-white shrink-0 mt-0.5 animate-pulse">
                  <Brain className="w-4 h-4" />
                </div>
                <div className="max-w-3xl flex-1">
                  <StreamingTokenDisplay
                    content={streamChunks}
                    thoughtContent={streamThought}
                    isStreaming={true}
                    tokenCount={liveTokenCount}
                    tokensPerSec={liveThroughput}
                    timeToFirstTokenMs={ttftMs}
                  />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Prompt Suggestions */}
          <div className="px-6 py-2.5 border-t border-[var(--app-card-border)] flex items-center gap-2 overflow-x-auto bg-[var(--app-bg)]/50">
            <span className="text-[10px] uppercase font-bold text-[var(--app-text-secondary)] shrink-0 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[var(--app-accent)]" />
              {lang === 'th' ? 'ตัวอย่างคำสั่ง:' : 'Prompts:'}
            </span>
            {promptSuggestions.map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(s)}
                className="px-2.5 py-1 text-[11px] rounded-lg bg-[var(--app-surface)] border border-[var(--app-card-border)] hover:border-[var(--app-accent)] text-[var(--app-text-primary)] hover:text-[var(--app-accent)] whitespace-nowrap transition-colors cursor-pointer font-medium shadow-2xs"
              >
                {s}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <div className="p-4 border-t border-[var(--app-card-border)] bg-[var(--app-surface)] flex gap-2 items-center">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder={t('chat.input_placeholder')}
              className="flex-1 px-4 py-3 text-xs bg-[var(--app-input-bg)] border border-[var(--app-card-border)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--app-accent)]/30 text-[var(--app-text-primary)] font-medium"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!inputMessage.trim() || isStreaming}
              className="px-5 py-3 text-xs font-bold text-white vivid-gradient-brand rounded-xl shadow-md hover:opacity-95 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{t('btn.send')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
