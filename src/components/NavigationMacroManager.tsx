import React, { useState, useEffect } from 'react';
import { ModuleId, NavigationMacro, NavigationMacroStep } from '../types';
import { useLanguage } from '../context/LanguageContext';
import {
  Play,
  Square,
  Circle,
  Plus,
  Trash2,
  Download,
  Upload,
  Check,
  X,
  Clock,
  Keyboard,
  ArrowRight,
  Workflow,
  Sparkles,
  RotateCcw,
  AlertCircle
} from 'lucide-react';

export const MODULE_NAV_INFO: Record<ModuleId, { altKey?: string; labelEn: string; labelTh: string }> = {
  command_center: { altKey: '1', labelEn: 'Command Center', labelTh: 'ศูนย์ปฏิบัติการหลัก' },
  conversational_intelligence: { altKey: '2', labelEn: 'Chat Core', labelTh: 'ระบบสนทนาอัจฉริยะ' },
  intelligence_core: { altKey: '3', labelEn: 'Intelligence Core', labelTh: 'แกนสมองกลหลัก' },
  dev_studio: { altKey: '4', labelEn: 'Dev Studio', labelTh: 'สตูดิโอนักพัฒนา' },
  research_lab: { altKey: '5', labelEn: 'Research Lab', labelTh: 'ห้องวิจัยการเรียนรู้' },
  automation_center: { altKey: '6', labelEn: 'Automation Center', labelTh: 'ศูนย์ระบบอัตโนมัติ' },
  knowledge_hub: { altKey: '7', labelEn: 'Knowledge Hub', labelTh: 'คลังปัญญาความรู้' },
  model_laboratory: { altKey: '8', labelEn: 'Model Laboratory', labelTh: 'ห้องปฏิบัติการทดลอง' },
  governance_security: { altKey: '9', labelEn: 'Governance & Security', labelTh: 'ธรรมาภิบาล & ความปลอดภัย' },
  experiment_center: { altKey: 'E', labelEn: 'Experiment Center', labelTh: 'ศูนย์ทดลองโมเดล' },
  api_platform: { altKey: 'A', labelEn: 'API Platform', labelTh: 'แพลตฟอร์ม API' },
  marketplace: { altKey: 'M', labelEn: 'Marketplace', labelTh: 'ตลาดปลั๊กอิน' },
  subscription_billing: { altKey: 'B', labelEn: 'Subscription Billing', labelTh: 'การเงิน & แผนบริการ' },
  analytics_bi: { altKey: 'I', labelEn: 'Analytics & BI', labelTh: 'การวิเคราะห์ & BI' },
  admin_console: { altKey: 'C', labelEn: 'Admin Console', labelTh: 'คอนโซลผู้ดูแลระบบ' },
  user_settings: { altKey: 'S', labelEn: 'User Settings', labelTh: 'การตั้งค่าระบบ' }
};

export const DEFAULT_PRESET_MACROS: NavigationMacro[] = [
  {
    id: 'preset_system_health',
    name: 'Daily System Health Audit',
    description: 'Inspect command status, core neural parameters, and security tamper proof in sequence.',
    shortcutKey: 'Alt+0',
    isPreset: true,
    createdAt: new Date().toISOString(),
    steps: [
      { moduleId: 'command_center', altKeyNum: '1', dwellMs: 1200 },
      { moduleId: 'intelligence_core', altKeyNum: '3', dwellMs: 1200 },
      { moduleId: 'governance_security', altKeyNum: '9', dwellMs: 1200 },
      { moduleId: 'analytics_bi', dwellMs: 1200 }
    ]
  },
  {
    id: 'preset_model_research',
    name: 'Model Lab & Experiment Flow',
    description: 'Rapid loop between developer studio, neural checkpoint lab, and conversational inference.',
    shortcutKey: 'Alt+R',
    isPreset: true,
    createdAt: new Date().toISOString(),
    steps: [
      { moduleId: 'dev_studio', altKeyNum: '4', dwellMs: 1200 },
      { moduleId: 'model_laboratory', altKeyNum: '8', dwellMs: 1200 },
      { moduleId: 'experiment_center', dwellMs: 1200 },
      { moduleId: 'conversational_intelligence', altKeyNum: '2', dwellMs: 1200 }
    ]
  },
  {
    id: 'preset_knowledge_automation',
    name: 'Knowledge & Automation Pipeline',
    description: 'Review knowledge chunks, background task jobs, and autonomous research cycles.',
    shortcutKey: 'Alt+K',
    isPreset: true,
    createdAt: new Date().toISOString(),
    steps: [
      { moduleId: 'knowledge_hub', altKeyNum: '7', dwellMs: 1200 },
      { moduleId: 'automation_center', altKeyNum: '6', dwellMs: 1200 },
      { moduleId: 'research_lab', altKeyNum: '5', dwellMs: 1200 }
    ]
  }
];

interface NavigationMacroManagerProps {
  isOpen: boolean;
  onClose: () => void;
  macros: NavigationMacro[];
  onSaveMacro: (macro: NavigationMacro) => void;
  onDeleteMacro: (macroId: string) => void;
  onRunMacro: (macro: NavigationMacro) => void;
  onStartRecording: () => void;
  isRecording: boolean;
  runningMacroId: string | null;
}

export const NavigationMacroManager: React.FC<NavigationMacroManagerProps> = ({
  isOpen,
  onClose,
  macros,
  onSaveMacro,
  onDeleteMacro,
  onRunMacro,
  onStartRecording,
  isRecording,
  runningMacroId
}) => {
  const { lang, t } = useLanguage();
  const [filterQuery, setFilterQuery] = useState('');
  const [exportNotice, setExportNotice] = useState(false);

  if (!isOpen) return null;

  const filteredMacros = macros.filter((m) =>
    m.name.toLowerCase().includes(filterQuery.toLowerCase()) ||
    m.shortcutKey.toLowerCase().includes(filterQuery.toLowerCase()) ||
    (m.description && m.description.toLowerCase().includes(filterQuery.toLowerCase()))
  );

  const handleExport = () => {
    const jsonStr = JSON.stringify(macros, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zyntheor-navigation-macros-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportNotice(true);
    setTimeout(() => setExportNotice(false), 2500);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target?.result as string);
        if (Array.isArray(parsed)) {
          parsed.forEach((m: any) => {
            if (m.name && Array.isArray(m.steps) && m.shortcutKey) {
              onSaveMacro({
                ...m,
                id: m.id || `macro_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`
              });
            }
          });
        }
      } catch (err) {
        console.error('Failed to import macros:', err);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-3xl bg-[var(--app-card)] border border-[var(--brand-border)] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-[var(--brand-border)] bg-[var(--app-surface)]/80 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl vivid-gradient-brand flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
              <Workflow className="w-5 h-5 text-cyan-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-[var(--app-text-primary)] text-base sm:text-lg">
                  {lang === 'th' ? 'แมโครนำทางอัตโนมัติ (Navigation Macros)' : 'Navigation Workflow Macros'}
                </h3>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[var(--brand-cyan-surface)] text-[var(--brand-electric-cyan)] border border-[var(--brand-electric-cyan)]/30">
                  {macros.length} {lang === 'th' ? 'รายการ' : 'Macros'}
                </span>
              </div>
              <p className="text-xs text-[var(--app-text-secondary)] mt-0.5">
                {lang === 'th'
                  ? 'บันทึกลำดับการสลับโมดูล (Alt+1..9) และเรียกใช้งานด้วยคีย์ลัดกำหนดเองในสัมผัสเดียว'
                  : 'Record module switch sequences (Alt+1..9) and trigger them with a single custom shortcut'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            type="button"
            className="p-2 rounded-xl text-[var(--app-text-secondary)] hover:text-white hover:bg-[var(--app-surface-elevated)] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar & Filter */}
        <div className="p-4 border-b border-[var(--app-card-border)] bg-[var(--app-bg-secondary)]/40 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder={lang === 'th' ? 'ค้นหาแมโคร หรือคีย์ลัด (เช่น Alt+0)...' : 'Search macros or shortcut (e.g. Alt+0)...'}
              className="w-full px-3 py-1.5 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] text-xs text-[var(--app-text-primary)] focus:outline-none focus:border-[var(--brand-electric-cyan)]"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => {
                onClose();
                onStartRecording();
              }}
              disabled={isRecording}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl vivid-gradient-brand text-xs font-bold text-white shadow-md hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
            >
              <Circle className="w-3.5 h-3.5 fill-red-400 text-red-400 animate-pulse" />
              <span>{lang === 'th' ? 'เริ่มบันทึกใหม่' : 'Record New Macro'}</span>
              <kbd className="hidden sm:inline-block px-1 py-0.2 text-[9px] bg-black/30 rounded border border-white/20 font-mono">
                Alt+Shift+R
              </kbd>
            </button>

            <button
              onClick={handleExport}
              title={lang === 'th' ? 'ส่งออกแมโครเป็นไฟล์ JSON' : 'Export macros as JSON'}
              className="p-2 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] text-[var(--app-text-secondary)] hover:text-white transition-colors cursor-pointer"
            >
              {exportNotice ? <Check className="w-4 h-4 text-emerald-400" /> : <Download className="w-4 h-4" />}
            </button>

            <label
              title={lang === 'th' ? 'นำเข้าแมโครจากไฟล์ JSON' : 'Import macros from JSON'}
              className="p-2 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] text-[var(--app-text-secondary)] hover:text-white transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
          </div>
        </div>

        {/* Macro List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
          {filteredMacros.length === 0 ? (
            <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-[var(--brand-border)] bg-[var(--app-surface)]/40">
              <Workflow className="w-10 h-10 text-[var(--brand-muted-silver)]/40 mx-auto mb-3" />
              <p className="text-xs text-[var(--app-text-secondary)] font-medium max-w-md mx-auto">
                {lang === 'th'
                  ? 'ยังไม่มีแมโครที่ตรงกับการค้นหา กดปุ่ม "เริ่มบันทึกใหม่" ด้านบนเพื่อจับลำดับการนำทาง Alt+1..9'
                  : 'No macros found. Click "Record New Macro" above to capture an Alt+1..9 navigation sequence.'}
              </p>
            </div>
          ) : (
            filteredMacros.map((macro) => {
              const isRunning = runningMacroId === macro.id;
              return (
                <div
                  key={macro.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    isRunning
                      ? 'border-[var(--brand-electric-cyan)] bg-[var(--brand-cyan-surface)]/40 shadow-lg ring-1 ring-[var(--brand-electric-cyan)]/30'
                      : 'border-[var(--brand-border)] bg-[var(--app-surface)] hover:border-[var(--brand-electric-cyan)]/50'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-[var(--app-text-primary)]">
                          {macro.name}
                        </span>
                        <kbd className="px-2 py-0.5 rounded-md bg-black/40 text-[var(--brand-aurora-coral)] border border-[var(--brand-border)] font-mono font-bold text-xs shadow-xs">
                          {macro.shortcutKey}
                        </kbd>
                        {macro.isPreset && (
                          <span className="px-2 py-0.5 rounded bg-[var(--brand-violet-surface)] text-[var(--brand-cosmic-violet)] border border-[var(--brand-cosmic-violet)]/30 text-[9px] font-bold uppercase">
                            {t('macro.preset')}
                          </span>
                        )}
                        {isRunning && (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-bold flex items-center gap-1 animate-pulse">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            RUNNING
                          </span>
                        )}
                      </div>
                      {macro.description && (
                        <p className="text-xs text-[var(--app-text-secondary)] line-clamp-2">
                          {macro.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <button
                        onClick={() => {
                          onClose();
                          onRunMacro(macro);
                        }}
                        disabled={isRunning}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl vivid-gradient-cyan text-xs font-bold text-white shadow-sm hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{lang === 'th' ? 'รันแมโคร' : 'Execute'}</span>
                      </button>

                      {!macro.isPreset && (
                        <button
                          onClick={() => onDeleteMacro(macro.id)}
                          title={lang === 'th' ? 'ลบแมโครนี้' : 'Delete macro'}
                          className="p-1.5 rounded-xl text-[var(--app-text-secondary)] hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Step Sequence Pills */}
                  <div className="mt-3 pt-3 border-t border-[var(--brand-border)]/60 flex items-center gap-1.5 overflow-x-auto text-[11px] font-mono">
                    <span className="text-[10px] uppercase font-bold text-[var(--app-text-secondary)] shrink-0 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[var(--brand-electric-cyan)]" />
                      {macro.steps.length} {lang === 'th' ? 'ขั้นตอน' : 'Steps'}:
                    </span>
                    {macro.steps.map((step, idx) => {
                      const info = MODULE_NAV_INFO[step.moduleId] || { labelEn: step.moduleId, labelTh: step.moduleId };
                      return (
                        <React.Fragment key={idx}>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[var(--app-bg-secondary)] border border-[var(--brand-border)] text-[var(--brand-soft-white)] whitespace-nowrap">
                            <span className="text-[var(--brand-electric-cyan)] font-bold">{idx + 1}.</span>
                            <span>{lang === 'th' ? info.labelTh : info.labelEn}</span>
                            {info.altKey && (
                              <span className="text-[9px] text-[var(--brand-aurora-coral)] opacity-85">
                                [Alt+{info.altKey}]
                              </span>
                            )}
                          </span>
                          {idx < macro.steps.length - 1 && (
                            <ArrowRight className="w-3 h-3 text-[var(--brand-muted-silver)]/50 shrink-0" />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-[var(--brand-border)] bg-[var(--app-surface)]/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--app-text-secondary)]">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-[var(--brand-electric-cyan)]" />
            <span>
              {lang === 'th'
                ? 'กดคีย์ลัดของแมโครได้ตลอดเวลาขณะใช้งานเพื่อสลับหน้าอัตโนมัติ'
                : 'Press macro shortcuts anytime to automate screen transitions'}
            </span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl border border-[var(--brand-border)] hover:bg-[var(--app-surface-elevated)] text-[var(--app-text-primary)] text-xs font-semibold cursor-pointer"
          >
            {lang === 'th' ? 'ปิด' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Floating Recorder Pill rendered when user is actively recording Alt+1..9 sequences
 */
interface MacroRecordingBarProps {
  isRecording: boolean;
  recordedSteps: NavigationMacroStep[];
  onFinishRecording: () => void;
  onCancelRecording: () => void;
}

export const MacroRecordingBar: React.FC<MacroRecordingBarProps> = ({
  isRecording,
  recordedSteps,
  onFinishRecording,
  onCancelRecording
}) => {
  const { lang } = useLanguage();
  if (!isRecording) return null;

  return (
    <aside aria-label="Macro recording controls" className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[94%] max-w-xl bg-[var(--brand-midnight-navy)]/95 border-2 border-[var(--brand-aurora-coral)] rounded-2xl p-3 shadow-2xl shadow-rose-950/60 backdrop-blur-md animate-in fade-in slide-in-from-top-4 duration-200">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-3.5 h-3.5 rounded-full bg-[var(--brand-aurora-coral)] animate-ping shrink-0" />
          <div className="truncate">
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>{lang === 'th' ? 'กำลังบันทึกแมโครนำทาง...' : 'Recording Navigation Macro...'}</span>
              <span className="px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 font-mono text-[10px]">
                {recordedSteps.length} {lang === 'th' ? 'ขั้นตอน' : 'Steps'}
              </span>
            </div>
            <div className="text-[10px] text-[var(--brand-muted-silver)] truncate">
              {lang === 'th' ? 'กด Alt+1..9 หรือคลิกโมดูลเพื่อบันทึก' : 'Press Alt+1..9 or click modules to record'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onFinishRecording}
            disabled={recordedSteps.length === 0}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--brand-electric-cyan)] hover:bg-[var(--brand-electric-cyan)]/90 text-black text-xs font-bold transition-all shadow-sm cursor-pointer disabled:opacity-40"
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            <span>{lang === 'th' ? 'บันทึก' : 'Save'}</span>
          </button>
          <button
            onClick={onCancelRecording}
            className="p-1.5 rounded-xl text-[var(--brand-muted-silver)] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Cancel recording (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live captured sequence pills */}
      {recordedSteps.length > 0 && (
        <div className="mt-2.5 pt-2 border-t border-[var(--brand-border)] flex items-center gap-1.5 overflow-x-auto text-[10px] font-mono">
          {recordedSteps.map((s, idx) => {
            const info = MODULE_NAV_INFO[s.moduleId] || { labelEn: s.moduleId, labelTh: s.moduleId };
            return (
              <React.Fragment key={idx}>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--brand-deep-space)] text-cyan-300 border border-cyan-500/30 whitespace-nowrap">
                  <span>{idx + 1}.</span>
                  <span>{lang === 'th' ? info.labelTh : info.labelEn}</span>
                </span>
                {idx < recordedSteps.length - 1 && (
                  <ArrowRight className="w-2.5 h-2.5 text-slate-500 shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}
    </aside>
  );
};

/**
 * Floating Playback Progress Banner
 */
interface MacroPlaybackBarProps {
  runningMacro: NavigationMacro | null;
  currentStepIndex: number;
  totalSteps: number;
  onStop: () => void;
}

export const MacroPlaybackBar: React.FC<MacroPlaybackBarProps> = ({
  runningMacro,
  currentStepIndex,
  totalSteps,
  onStop
}) => {
  const { lang } = useLanguage();
  if (!runningMacro) return null;

  const currentStep = runningMacro.steps[currentStepIndex];
  const info = currentStep ? MODULE_NAV_INFO[currentStep.moduleId] : null;

  return (
    <aside aria-label="Macro playback status" className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-lg bg-[var(--brand-midnight-navy)]/95 border-2 border-[var(--brand-electric-cyan)] rounded-2xl p-3 shadow-2xl shadow-cyan-950/60 backdrop-blur-md animate-in fade-in slide-in-from-top-4 duration-200">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg vivid-gradient-cyan flex items-center justify-center text-white shrink-0">
            <Play className="w-3.5 h-3.5 fill-current animate-pulse" />
          </div>
          <div className="truncate">
            <div className="text-xs font-bold text-white flex items-center gap-1.5 truncate">
              <span className="text-[var(--brand-electric-cyan)] font-mono">[{runningMacro.shortcutKey}]</span>
              <span className="truncate">{runningMacro.name}</span>
            </div>
            <div className="text-[10px] text-[var(--brand-muted-silver)] truncate">
              {lang === 'th' ? 'ขั้นตอน' : 'Step'} {currentStepIndex + 1}/{totalSteps}:{' '}
              <span className="text-white font-semibold">
                {info ? (lang === 'th' ? info.labelTh : info.labelEn) : currentStep?.moduleId}
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={onStop}
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/30 text-xs font-semibold cursor-pointer shrink-0 transition-colors"
          title="Stop playback (Esc)"
        >
          <Square className="w-3 h-3 fill-current" />
          <span>{lang === 'th' ? 'หยุด (Esc)' : 'Stop'}</span>
        </button>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-black/40 rounded-full mt-2.5 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[var(--brand-electric-cyan)] to-[var(--brand-aurora-coral)] transition-all duration-300 ease-out"
          style={{ width: `${((currentStepIndex + 1) / totalSteps) * 100}%` }}
        />
      </div>
    </aside>
  );
};

/**
 * Modal to save recorded macro
 */
interface MacroSaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  recordedSteps: NavigationMacroStep[];
  onSave: (macro: NavigationMacro) => void;
  existingShortcuts: string[];
}

export const MacroSaveModal: React.FC<MacroSaveModalProps> = ({
  isOpen,
  onClose,
  recordedSteps,
  onSave,
  existingShortcuts
}) => {
  const { lang } = useLanguage();
  const [macroName, setMacroName] = useState('');
  const [macroDesc, setMacroDesc] = useState('');
  const [shortcutKey, setShortcutKey] = useState('Alt+M');
  const [dwellSeconds, setDwellSeconds] = useState(1.2);

  useEffect(() => {
    if (isOpen && recordedSteps.length > 0) {
      // Auto-suggest name based on captured steps
      const names = recordedSteps.slice(0, 3).map((s) => {
        const info = MODULE_NAV_INFO[s.moduleId];
        return lang === 'th' ? info?.labelTh : info?.labelEn;
      }).filter(Boolean);
      setMacroName(lang === 'th' ? `ลำดับงาน ${names.join(' → ')}` : `Flow: ${names.join(' ➔ ')}`);

      // Find first unused shortcut
      const suggestions = ['Alt+0', 'Alt+M', 'Alt+R', 'Alt+K', 'Alt+P', 'Alt+J', 'Alt+U', 'Alt+Z', 'Alt+X', 'Alt+Q'];
      const firstAvailable = suggestions.find((s) => !existingShortcuts.includes(s)) || 'Alt+M';
      setShortcutKey(firstAvailable);
    }
  }, [isOpen, recordedSteps, lang]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!macroName.trim() || recordedSteps.length === 0) return;
    const dwellMs = Math.round(dwellSeconds * 1000);
    const macro: NavigationMacro = {
      id: `macro_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: macroName.trim(),
      description: macroDesc.trim() || undefined,
      shortcutKey: shortcutKey.trim(),
      steps: recordedSteps.map((s) => ({ ...s, dwellMs })),
      createdAt: new Date().toISOString()
    };
    onSave(macro);
    onClose();
  };

  const shortcutOptions = ['Alt+0', 'Alt+M', 'Alt+R', 'Alt+K', 'Alt+P', 'Alt+J', 'Alt+U', 'Alt+Z', 'Alt+X', 'Alt+Q'];

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-[var(--app-card)] border border-[var(--brand-border)] rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="p-5 border-b border-[var(--brand-border)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl vivid-gradient-brand flex items-center justify-center text-white font-bold">
              <Workflow className="w-4 h-4 text-cyan-200" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-[var(--app-text-primary)]">
                {lang === 'th' ? 'บันทึกแมโครนำทางใหม่' : 'Save Navigation Macro'}
              </h3>
              <p className="text-[11px] text-[var(--app-text-secondary)]">
                {recordedSteps.length} {lang === 'th' ? 'ขั้นตอนที่บันทึกได้' : 'steps captured'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-[var(--app-text-secondary)] hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          {/* Step Sequence Preview */}
          <div className="p-3 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)]">
            <label className="block text-[10px] font-bold uppercase text-[var(--app-text-secondary)] mb-2">
              {lang === 'th' ? 'ลำดับการสลับโมดูลที่บันทึกไว้' : 'Captured Sequence'}
            </label>
            <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] font-mono">
              {recordedSteps.map((s, idx) => {
                const info = MODULE_NAV_INFO[s.moduleId];
                return (
                  <React.Fragment key={idx}>
                    <span className="px-2 py-1 rounded-lg bg-[var(--brand-deep-space)] text-cyan-300 border border-cyan-500/30 whitespace-nowrap">
                      {idx + 1}. {lang === 'th' ? info?.labelTh : info?.labelEn}
                    </span>
                    {idx < recordedSteps.length - 1 && (
                      <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Name Input */}
          <div>
            <label className="block font-bold text-[var(--app-text-primary)] mb-1">
              {lang === 'th' ? 'ชื่อแมโคร (Macro Name)' : 'Macro Name'}
            </label>
            <input
              type="text"
              value={macroName}
              onChange={(e) => setMacroName(e.target.value)}
              placeholder="e.g. Daily Health & Security Tour"
              className="w-full px-3 py-2 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] text-[var(--app-text-primary)] font-medium focus:outline-none focus:border-[var(--brand-electric-cyan)]"
            />
          </div>

          {/* Shortcut Selector */}
          <div>
            <label className="block font-bold text-[var(--app-text-primary)] mb-1">
              {lang === 'th' ? 'คีย์ลัดสั่งรันด่วน (Trigger Shortcut)' : 'Trigger Shortcut'}
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {shortcutOptions.map((opt) => {
                const isTaken = existingShortcuts.includes(opt);
                const isSelected = shortcutKey === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setShortcutKey(opt)}
                    className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--brand-electric-cyan)] text-black border border-[var(--brand-electric-cyan)] shadow-sm'
                        : isTaken
                        ? 'bg-black/20 text-[var(--brand-muted-silver)]/50 border border-[var(--brand-border)]'
                        : 'bg-[var(--app-surface)] text-[var(--brand-aurora-coral)] border border-[var(--brand-border)] hover:border-[var(--brand-aurora-coral)]'
                    }`}
                  >
                    {opt} {isTaken && !isSelected && '(In use)'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step Dwell Time */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-[var(--app-text-primary)]">
                {lang === 'th' ? 'หน่วงเวลาในแต่ละหน้า (Step Dwell Time)' : 'Step Dwell Time'}
              </label>
              <span className="font-mono text-cyan-400 font-bold">{dwellSeconds.toFixed(1)}s</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="5.0"
              step="0.1"
              value={dwellSeconds}
              onChange={(e) => setDwellSeconds(parseFloat(e.target.value))}
              className="w-full accent-[var(--brand-electric-cyan)] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[var(--app-text-secondary)] mt-0.5 font-mono">
              <span>0.5s (Fast)</span>
              <span>1.2s (Standard)</span>
              <span>5.0s (Slow Tour)</span>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="p-4 border-t border-[var(--brand-border)] bg-[var(--app-surface)]/60 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[var(--brand-border)] text-[var(--app-text-secondary)] hover:text-white text-xs font-semibold cursor-pointer"
          >
            {lang === 'th' ? 'ยกเลิก' : 'Cancel'}
          </button>
          <button
            onClick={handleSave}
            disabled={!macroName.trim()}
            className="px-4 py-2 rounded-xl vivid-gradient-brand text-white text-xs font-bold shadow-md hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
          >
            {lang === 'th' ? 'บันทึกแมโคร' : 'Save Macro'}
          </button>
        </div>
      </div>
    </div>
  );
};
