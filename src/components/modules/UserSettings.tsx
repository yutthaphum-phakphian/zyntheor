import React, { useState } from 'react';
import { VividCard } from '../ui/VividCard';
import { ThemeSwitcher } from '../ThemeSwitcher';
import { useLanguage } from '../../context/LanguageContext';
import { Settings, User, Bell, HardDrive, Download, Save, ShieldCheck, Palette } from 'lucide-react';

export const UserSettings: React.FC = () => {
  const { t, lang } = useLanguage();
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
      {/* 1. Vivid Appearance & Theme Engine Card */}
      <VividCard
        title={lang === 'th' ? 'ระบบสลับสีและธีม (Vivid Appearance & Theme Engine)' : 'Vivid Appearance & Theme Engine'}
        subtitle={
          lang === 'th'
            ? 'ปรับแต่งธีม Light, Dark, Midnight Navy, Vivid Cyan และปรับความเข้มของสี Accent ได้ทันทีโดยไม่ต้องโหลดแอปใหม่'
            : 'Customize Light, Dark, Midnight Navy, Vivid Cyan themes and accent intensity without a full page reload.'
        }
        gradientAccent="cyan"
      >
        <ThemeSwitcher />
      </VividCard>

      {/* 2. Tenant & Profile Configuration */}
      <VividCard
        title={lang === 'th' ? 'การตั้งค่าระบบและสภาพแวดล้อม Sovereign' : 'Tenant & Profile Configuration'}
        subtitle={lang === 'th' ? 'พารามิเตอร์ของระบบและความจำถาวร' : 'Sovereign environment settings & memory persistence'}
        gradientAccent="purple"
      >
        <div className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
              {lang === 'th' ? 'ชื่อองค์กร / ตัวระบุ Tenant' : 'Organization / Tenant Identifier'}
            </label>
            <input
              type="text"
              value={tenantName}
              onChange={(e) => setTenantName(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">ToolGateway Timeout (ms)</label>
              <input
                type="number"
                value={executionTimeout}
                onChange={(e) => setExecutionTimeout(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Memory Persistence Policy</label>
              <select
                value={memoryRetention}
                onChange={(e) => setMemoryRetention(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 font-medium"
              >
                <option value="infinite">Infinite Persistence (Disk-Backed)</option>
                <option value="session">Session Only (Volatile)</option>
                <option value="airgap">Air-Gapped Encrypted</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={downloadAuditLog}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {lang === 'th' ? 'ส่งออก Audit Ledger (.json)' : 'Export Full Audit Ledger (.json)'}
            </button>

            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white vivid-gradient-brand rounded-xl shadow-md hover:opacity-95 transition-all cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {saved ? (lang === 'th' ? 'บันทึกเรียบร้อย' : 'Settings Saved') : (lang === 'th' ? 'บันทึกการตั้งค่า' : 'Save Preferences')}
            </button>
          </div>
        </div>
      </VividCard>
    </div>
  );
};
