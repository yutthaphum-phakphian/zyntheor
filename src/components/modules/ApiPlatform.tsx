import React, { useState } from 'react';
import { VividCard } from '../ui/VividCard';
import { MetricCard } from '../ui/MetricCard';
import { Terminal, Key, Copy, Check, Send, ShieldCheck, Code2 } from 'lucide-react';

export const ApiPlatform: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'curl' | 'node' | 'python'>('node');
  const [apiKey, setApiKey] = useState('zy_live_sovereign_7f88088ef2b13344_key');
  const [copied, setCopied] = useState(false);
  const [testOutput, setTestOutput] = useState<any>(null);
  const [testing, setTesting] = useState(false);

  const copyKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const runQuickApiTest = async () => {
    setTesting(true);
    try {
      const res = await fetch('/api/system/status');
      const data = await res.json();
      setTestOutput(data);
    } catch (err: any) {
      setTestOutput({ error: err.message });
    } finally {
      setTesting(false);
    }
  };

  const codeSnippets = {
    curl: `curl -X POST https://your-domain/api/inference/generate \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${apiKey}" \\
  -d '{"prompt": "Analyze Thai & English semantic alignment with reasoning chain", "max_tokens": 128}'`,
    node: `import fetch from 'node-fetch';

// Call Native 33.7M Neural Model with Reasoning Chain
const response = await fetch('https://your-domain/api/inference/generate', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ${apiKey}'
  },
  body: JSON.stringify({
    prompt: 'Synthesize verified neural reasoning plan',
    max_tokens: 128
  })
});

const result = await response.json();
console.log('Model Output:', result.text);
console.log('Reasoning Steps:', result.reasoning_chain);
console.log('Latency:', result.latency_ms, 'ms');`,
    python: `import requests, json

url = "https://your-domain/api/inference/generate"
headers = {
    "Content-Type": "application/json",
    "Authorization": f"Bearer {apiKey}"
}
payload = {
    "prompt": "Evaluate cognitive reasoning depth across Thai & English",
    "max_tokens": 128
}

response = requests.post(url, json=payload, headers=headers)
data = response.json()
print("Generated Tokens:", data.get("text"))
print("Reasoning Chain:", data.get("reasoning_chain"))
print(f"Inference Latency: {data.get('latency_ms')}ms")`
  };

  return (
    <div className="space-y-8">
      {/* API Key Card */}
      <VividCard
        title="Sovereign API Credentials & Key Management"
        subtitle="Cryptographically verified tenant keys for native intelligence inference and episodic memory"
        gradientAccent="cyan"
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[var(--brand-cosmic-violet)] flex items-center justify-center shrink-0">
              <Key className="w-5 h-5" />
            </div>
            <div className="truncate">
              <div className="text-[11px] font-bold text-slate-400 uppercase">Production API Key</div>
              <div className="font-mono text-xs font-semibold text-slate-800 truncate">{apiKey}</div>
            </div>
          </div>
          <button
            onClick={copyKey}
            className="w-full sm:w-auto px-4 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-cyan-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
            <span>{copied ? 'Copied' : 'Copy Key'}</span>
          </button>
        </div>
      </VividCard>

      {/* Code Snippets & Interactive Tester */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <VividCard title="SDK & Integration Snippets" subtitle="Integrate sovereign agents directly into your CI/CD pipeline">
          <div className="space-y-3">
            <div className="flex gap-2 border-b border-slate-100 pb-2">
              {(['node', 'python', 'curl'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase ${
                    activeTab === tab
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {tab === 'node' ? 'TypeScript / Node' : tab === 'python' ? 'Python SDK' : 'cURL'}
                </button>
              ))}
            </div>
            <div className="p-4 bg-[var(--app-surface)] rounded-xl text-slate-200 font-mono text-xs overflow-x-auto min-h-[220px]">
              <pre>{codeSnippets[activeTab]}</pre>
            </div>
          </div>
        </VividCard>

        {/* Live Test Response */}
        <VividCard
          title="Interactive API Endpoint Tester"
          subtitle="Direct call to GET /api/system/status"
          headerAction={
            <button
              onClick={runQuickApiTest}
              disabled={testing}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white vivid-gradient-brand rounded-xl cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {testing ? 'Testing...' : 'Send Request'}
            </button>
          }
        >
          <div className="p-4 bg-[var(--app-surface)] rounded-xl text-slate-200 font-mono text-xs overflow-x-auto min-h-[260px] max-h-[300px]">
            {testOutput ? (
              <pre className="text-cyan-300">{JSON.stringify(testOutput, null, 2)}</pre>
            ) : (
              <span className="text-slate-500 italic">
                Click "Send Request" to test endpoint response.
              </span>
            )}
          </div>
        </VividCard>
      </div>
    </div>
  );
};
