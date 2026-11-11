import React, { useState } from 'react';
import { VividCard } from '../ui/VividCard';
import { Settings, User, Bell, HardDrive, Download, Save, ShieldCheck } from 'lucide-react';

export const UserSettings: React.FC = () => {
  const [tenantName, setTenantName] = useState('Sovereign Enterprise Prime');
  const [executionTimeout, setExecutionTimeout] = useState('5000');
  const [memoryRetention, setMemoryRetention] = useState('infinite');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const downloadAuditLog = () => {
    window.open('/api/audit?limit=200', '_blank');
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <VividCard title="Tenant & Profile Configuration" subtitle="Sovereign environment settings" gradientAccent="cyan">
        <div className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-bold mb-1">Organization / Tenant Identifier</label>
            <input
              type="text"
              value={tenantName}
              onChange={(e) => setTenantName(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">ToolGateway Timeout (ms)</label>
              <input
                type="number"
                value={executionTimeout}
                onChange={(e) => setExecutionTimeout(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Memory Persistence Policy</label>
              <select
                value={memoryRetention}
                onChange={(e) => setMemoryRetention(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium"
              >
                <option value="infinite">Infinite Persistence (Disk-Backed)</option>
                <option value="session">Session Only (Volatile)</option>
                <option value="airgap">Air-Gapped Encrypted</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-between border-t border-slate-100">
            <button
              onClick={downloadAuditLog}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Full Audit Ledger (.json)
            </button>

            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white vivid-gradient-brand rounded-xl shadow-md hover:opacity-95 transition-all cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {saved ? 'Settings Saved' : 'Save Preferences'}
            </button>
          </div>
        </div>
      </VividCard>
    </div>
  );
};
