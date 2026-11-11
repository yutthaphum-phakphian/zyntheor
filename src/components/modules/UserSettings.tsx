import React, { useState, useEffect } from 'react';
import { VividCard } from '../ui/VividCard';
import { ThemeSwitcher } from '../ThemeSwitcher';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth, AuthRole } from '../../context/AuthContext';
import {
  User,
  Palette,
  Cpu,
  Database,
  ShieldCheck,
  Activity,
  Code2,
  Building2,
  Lock,
  Trash2,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

type ControlRole = AuthRole;
type ControlSection =
  | 'account'
  | 'appearance'
  | 'intelligence'
  | 'memory'
  | 'security'
  | 'runtime'
  | 'developer'
  | 'organization'
  | 'access';

interface ConfigAuditEntry {
  id: string;
  actor: ControlRole;
  timestamp: string;
  setting: string;
  oldValue: string;
  newValue: string;
}

export const UserSettings: React.FC = () => {
  const { lang } = useLanguage();
  const { role, setRole, session } = useAuth();
  const [activeSection, setActiveSection] = useState<ControlSection>('appearance');
  const [tenantName, setTenantName] = useState(session.tenantId);
  const [memoryRetention, setMemoryRetention] = useState('infinite');
  const [sovereigntyStatus, setSovereigntyStatus] = useState<'VERIFIED' | 'PARTIAL'>('PARTIAL');
  const [configAudit, setConfigAudit] = useState<ConfigAuditEntry[]>([]);
  const [rolePermissions, setRolePermissions] = useState<Record<ControlRole, Record<string, boolean>>>({
    User: { nativeInference: true, modelTraining: false, sandboxExec: false, auditExport: false },
    Developer: { nativeInference: true, modelTraining: true, sandboxExec: true, auditExport: true },
    Administrator: { nativeInference: true, modelTraining: true, sandboxExec: true, auditExport: true }
  });

  useEffect(() => {
    fetch('/api/system/status')
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setSovereigntyStatus('VERIFIED');
      })
      .catch(() => setSovereigntyStatus('PARTIAL'));
  }, []);

  const recordConfigChange = (setting: string, oldValue: string, newValue: string) => {
    if (oldValue === newValue) return;
    setConfigAudit((prev) => [
      {
        id: `cfg-${Date.now()}`,
        actor: role,
        timestamp: new Date().toISOString(),
        setting,
        oldValue,
        newValue
      },
      ...prev.slice(0, 19)
    ]);
  };

  const sections: Array<{ id: ControlSection; label: string; thLabel: string; icon: React.ReactNode }> = [
    { id: 'account', label: '1. Account & Identity', thLabel: '1. บัญชีและตัวตน', icon: <User className="w-3.5 h-3.5" /> },
    { id: 'appearance', label: '2. Appearance & TTS', thLabel: '2. ธีม ภาษา และเสียง', icon: <Palette className="w-3.5 h-3.5" /> },
    { id: 'intelligence', label: '3. Native Intelligence', thLabel: '3. ระบบประสาทเทียม', icon: <Cpu className="w-3.5 h-3.5" /> },
    { id: 'memory', label: '4. Memory & Knowledge', thLabel: '4. ความจำและข้อมูล', icon: <Database className="w-3.5 h-3.5" /> },
    { id: 'security', label: '5. Security & Privacy', thLabel: '5. ความปลอดภัย', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
    { id: 'runtime', label: '6. System & Runtime', thLabel: '6. ระบบและรันไทม์', icon: <Activity className="w-3.5 h-3.5" /> },
    { id: 'developer', label: '7. Developer & APIs', thLabel: '7. นักพัฒนาและ API', icon: <Code2 className="w-3.5 h-3.5" /> },
    { id: 'organization', label: '8. Organization', thLabel: '8. องค์กรและการค้า', icon: <Building2 className="w-3.5 h-3.5" /> },
    { id: 'access', label: '9. Access Control', thLabel: '9. ควบคุมสิทธิ์ (RBAC)', icon: <Lock className="w-3.5 h-3.5" /> }
  ];

  const handleClearLocalData = () => {
    localStorage.removeItem('zyntheor_quick_logs');
    localStorage.removeItem('zyntheor_log_snapshots');
    recordConfigChange('Local Session Logs & Snapshots', 'PRESENT', 'CLEARED');
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* System Control Center Header + RBAC Switcher */}
      <VividCard
        title={lang === 'th' ? 'ศูนย์ควบคุมระบบ ZYNTHEOR (System Control Center)' : 'ZYNTHEOR System Control Center'}
        subtitle={
          lang === 'th'
            ? 'ควบคุมผู้ใช้ ระบบประสาทเทียม ความปลอดภัย และโครงสร้างพื้นฐาน พร้อมบันทึก Audit Trail'
            : 'Unified RBAC control plane for Identity, Native Intelligence, Security, and Runtime'
        }
        gradientAccent="emerald"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#A7BDB2]">
              {lang === 'th' ? 'สิทธิ์การเข้าถึง (RBAC):' : 'Active Role:'}
            </span>
            {(['User', 'Developer', 'Administrator'] as ControlRole[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  role === r
                    ? 'bg-[#10B981]/20 text-[#10B981] border-[#10B981]'
                    : 'bg-[#0D211E] text-[#A7BDB2] border-[#24483D] hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Security Invariant Badges (Protected Semantic Colors) */}
          <div className="flex items-center gap-2 text-[11px] font-mono">
            <span
              className="px-2.5 py-1 rounded-md font-bold flex items-center gap-1"
              style={{
                backgroundColor: 'rgba(16, 185, 129, 0.14)',
                color: 'var(--status-verified)',
                border: '1px solid rgba(16, 185, 129, 0.4)'
              }}
            >
              <CheckCircle2 className="w-3 h-3" />
              SOVEREIGNTY: {sovereigntyStatus}
            </span>
            <span
              className="px-2.5 py-1 rounded-md font-bold flex items-center gap-1"
              style={{
                backgroundColor: 'rgba(244, 63, 94, 0.14)',
                color: 'var(--status-blocked)',
                border: '1px solid rgba(244, 63, 94, 0.4)'
              }}
            >
              <Lock className="w-3 h-3" />
              EXTERNAL AI: BLOCKED
            </span>
          </div>
        </div>
      </VividCard>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Navigation */}
        <div className="space-y-1.5">
          {sections
            .filter((sec) => {
              if (role === 'User') {
                return ['account', 'appearance', 'memory'].includes(sec.id);
              }
              if (role === 'Developer') {
                return ['account', 'appearance', 'intelligence', 'memory', 'runtime', 'developer'].includes(sec.id);
              }
              return true;
            })
            .map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveSection(sec.id)}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer text-left ${
                activeSection === sec.id
                  ? 'bg-[#102B25] text-[#10B981] border-[#10B981]/60'
                  : 'bg-[#0D211E] text-[#A7BDB2] border-[#24483D] hover:text-[#F0F7F3]'
              }`}
            >
              {sec.icon}
              <span>{lang === 'th' ? sec.thLabel : sec.label}</span>
            </button>
          ))}
        </div>

        {/* Right Content */}
        <div className="lg:col-span-3 space-y-6">
          {activeSection === 'appearance' && (
            <VividCard
              title={lang === 'th' ? 'ธีม ภาษา และประสบการณ์ผู้ใช้' : 'Appearance, Language & Experience'}
              subtitle="Emerald Graphite + Amber Obsidian Theme Engine"
              gradientAccent="emerald"
            >
              <ThemeSwitcher />
            </VividCard>
          )}

          {activeSection === 'account' && (
            <VividCard title="Account & Identity" subtitle="Profile, Session & Tenant Identity" gradientAccent="emerald">
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#A7BDB2] font-bold mb-1">Tenant Identifier</label>
                  <input
                    type="text"
                    value={tenantName}
                    onChange={(e) => {
                      recordConfigChange('tenantName', tenantName, e.target.value);
                      setTenantName(e.target.value);
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#071B18] border border-[#24483D] text-[#F0F7F3]"
                  />
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#0D211E] border border-[#24483D]">
                  <span className="text-[#A7BDB2]">Active RBAC Role</span>
                  <span className="font-mono font-bold text-[#10B981]">{role}</span>
                </div>
              </div>
            </VividCard>
          )}

          {activeSection === 'intelligence' && (
            <VividCard title="Native Intelligence" subtitle="33.7M Sovereign Transformer Policy" gradientAccent="emerald">
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between p-3 rounded-xl bg-[#0D211E] border border-[#24483D]">
                  <span className="text-[#A7BDB2]">Active Native Model</span>
                  <span className="font-mono font-bold text-[#F0F7F3]">ZYNTHEOR Q+ 33.9M (READ-ONLY)</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-[#0D211E] border border-[#24483D]">
                  <span className="text-[#A7BDB2]">Full-Model Training Status</span>
                  <span className="font-mono font-bold text-amber-400">PARTIAL</span>
                </div>
              </div>
            </VividCard>
          )}

          {activeSection === 'memory' && (
            <VividCard title="Data Sovereignty & Memory" subtitle="Retention, Backup & Local Data Deletion" gradientAccent="emerald">
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-[#A7BDB2] font-bold mb-1">Episodic Memory Retention</label>
                  <select
                    value={memoryRetention}
                    onChange={(e) => {
                      recordConfigChange('memoryRetention', memoryRetention, e.target.value);
                      setMemoryRetention(e.target.value);
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#071B18] border border-[#24483D] text-[#F0F7F3]"
                  >
                    <option value="infinite">Infinite (Local Sovereign Disk)</option>
                    <option value="90d">90 Days Rolling</option>
                    <option value="30d">30 Days Rolling</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={handleClearLocalData}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-rose-950/50 text-rose-300 border border-rose-500/40 hover:bg-rose-950 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear Local Session Logs & Snapshots
                </button>
              </div>
            </VividCard>
          )}

          {activeSection === 'access' && (
            <VividCard
              title="Access Control (RBAC Permissions)"
              subtitle={`Granular native intelligence permissions for ${role}`}
              gradientAccent="emerald"
            >
              <div className="space-y-2.5 text-xs">
                {[
                  { key: 'nativeInference', label: 'Native Neural Inference (33.7M)' },
                  { key: 'modelTraining', label: 'Model Laboratory Training' },
                  { key: 'sandboxExec', label: 'DevStudio Sandbox Execution' },
                  { key: 'auditExport', label: 'Audit Ledger & Provenance Export' }
                ].map((perm) => {
                  const enabled = rolePermissions[role][perm.key];
                  return (
                    <div
                      key={perm.key}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#0D211E] border border-[#24483D]"
                    >
                      <span className="text-[#F0F7F3] font-semibold">{perm.label}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = !enabled;
                          setRolePermissions((prev) => ({
                            ...prev,
                            [role]: { ...prev[role], [perm.key]: next }
                          }));
                          recordConfigChange(`${role}.${perm.key}`, String(enabled), String(next));
                        }}
                        className={`px-3 py-1 rounded-md text-[11px] font-bold border cursor-pointer transition-colors ${
                          enabled
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        }`}
                      >
                        {enabled ? 'ALLOWED' : 'DENIED'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </VividCard>
          )}

          {(activeSection === 'security' ||
            activeSection === 'runtime' ||
            activeSection === 'developer' ||
            activeSection === 'organization') && (
            <VividCard
              title={sections.find((s) => s.id === activeSection)?.label || 'System Policy'}
              subtitle="Backend-enforced sovereign configuration (READ-ONLY)"
              gradientAccent="emerald"
            >
              <div className="p-3 rounded-xl bg-[#0D211E] border border-[#24483D] text-xs text-[#A7BDB2] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  {role === 'Administrator'
                    ? 'Administrator view active. Server-side secrets, ToolGateway sandbox barriers, and scheduler policies are enforced in server.ts.'
                    : `Read-only for ${role} role. Switch to Administrator to inspect full governance controls.`}
                </span>
              </div>
            </VividCard>
          )}

          {/* Configuration Integrity Audit Trail */}
          <VividCard
            title="Configuration Integrity Audit Trail"
            subtitle="Every setting mutation is logged with actor, timestamp, old value & new value"
            gradientAccent="amber"
          >
            {configAudit.length === 0 ? (
              <div className="text-xs text-[#A7BDB2] italic">No configuration changes recorded in this session.</div>
            ) : (
              <div className="space-y-1.5 max-h-40 overflow-y-auto font-mono text-[11px]">
                {configAudit.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-[#071B18] border border-[#24483D]"
                  >
                    <span className="text-[#10B981] font-bold">[{entry.actor}] {entry.setting}</span>
                    <span className="text-[#A7BDB2]">
                      {entry.oldValue} → <span className="text-[#FFB454]">{entry.newValue}</span>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </VividCard>
        </div>
      </div>
    </div>
  );
};
