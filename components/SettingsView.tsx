
import React, { useState } from 'react';
import { 
  Folder, 
  Trash2, 
  ToggleLeft, 
  ToggleRight, 
  Cpu, 
  ShieldCheck,
  Eye,
  CheckCircle,
  Pencil,
  Check,
  X
} from 'lucide-react';
import { UserSettings, QualityPreset } from '../types';

interface SettingsViewProps {
  settings: UserSettings;
  setSettings: (s: UserSettings | ((prev: UserSettings) => UserSettings)) => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ settings, setSettings }) => {
  const [isEditingPath, setIsEditingPath] = useState(false);
  const [tempPath, setTempPath] = useState(settings.basePath);

  // Functional updates ensure strictly decoupled state flipping
  const toggle = (key: keyof UserSettings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSavePath = () => {
    if (tempPath.trim()) {
      setSettings((prev) => ({ ...prev, basePath: tempPath.trim() }));
      setIsEditingPath(false);
    }
  };

  const handleCancelPath = () => {
    setTempPath(settings.basePath);
    setIsEditingPath(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold tracking-tight">System Configuration</h2>
        <p className="text-sm text-slate-500 dark:text-zinc-400">Manage automation pipelines and hardware resources.</p>
      </div>

      <div className="space-y-6">
        {/* Core Settings Group - Simplified CSS to avoid cursor lag */}
        <section className="bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200 dark:border-zinc-800 divide-y divide-slate-100 dark:divide-zinc-800 shadow-sm overflow-hidden transition-none">
          <div className="p-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Core Workflow</h3>
            
            <div className="space-y-6">
              {/* Output Directory Row */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-4 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-slate-500 shrink-0">
                    <Folder className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">Output Directory</p>
                    {isEditingPath ? (
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mt-2">
                        <input 
                          type="text" 
                          value={tempPath} 
                          onChange={(e) => setTempPath(e.target.value)}
                          className="text-xs bg-white dark:bg-zinc-800 border border-kiwami-500/50 rounded px-3 py-1.5 outline-none focus:ring-2 focus:ring-kiwami-500/20 w-full sm:w-64 font-mono shadow-inner"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSavePath();
                            if (e.key === 'Escape') handleCancelPath();
                          }}
                        />
                        <div className="flex gap-1">
                          <button 
                            onClick={handleSavePath} 
                            className="p-1.5 text-white bg-kiwami-600 hover:bg-kiwami-700 rounded shadow-sm transition-colors"
                            title="Save Path"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={handleCancelPath} 
                            className="p-1.5 text-slate-500 bg-slate-100 dark:bg-zinc-700 hover:bg-slate-200 dark:hover:bg-zinc-600 rounded shadow-sm transition-colors"
                            title="Cancel"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 truncate max-w-full font-mono mt-1 bg-slate-50 dark:bg-zinc-800/50 px-2 py-1 rounded inline-block border border-slate-100 dark:border-zinc-800">
                        {settings.basePath}
                      </p>
                    )}
                  </div>
                </div>
                {!isEditingPath && (
                  <button 
                    onClick={() => {
                      setTempPath(settings.basePath);
                      setIsEditingPath(true);
                    }}
                    className="flex items-center gap-2 text-xs bg-slate-50 dark:bg-zinc-800 px-4 py-2 rounded-lg font-bold hover:bg-kiwami-600 hover:text-white transition-all border border-slate-200 dark:border-zinc-700 shrink-0 active:scale-95 shadow-sm"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Modify
                  </button>
                )}
              </div>

              {/* Hardware Acceleration Row - Functional Decoupled Toggle */}
              <div className="flex items-center justify-between">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-slate-500 shrink-0">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Hardware Acceleration</p>
                    <p className="text-xs text-slate-400">Leverage GPU/Transcoding blocks for speed</p>
                  </div>
                </div>
                <button 
                  onClick={() => toggle('hardwareAcceleration')} 
                  className="transition-transform active:scale-75 duration-75"
                >
                  {settings.hardwareAcceleration ? (
                    <ToggleRight className="w-10 h-10 text-kiwami-500 fill-kiwami-500/10" />
                  ) : (
                    <ToggleLeft className="w-10 h-10 text-slate-300 dark:text-zinc-700" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
             {/* Smart Folders Row */}
             <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <p className="text-sm font-semibold">Automated Subfolders</p>
                  <p className="text-xs text-slate-400">Sort by format inside output directory</p>
                </div>
                <button onClick={() => toggle('smartFolders')} className="transition-transform active:scale-75">
                  {settings.smartFolders ? (
                    <ToggleRight className="w-10 h-10 text-kiwami-500 fill-kiwami-500/10" />
                  ) : (
                    <ToggleLeft className="w-10 h-10 text-slate-300 dark:text-zinc-700" />
                  )}
                </button>
             </div>

             {/* Auto Delete Row */}
             <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <p className="text-sm font-semibold">Delete Originals Post-Convert</p>
                  <p className="text-xs text-slate-400">Strict mode: clean up source files automatically</p>
                </div>
                <button onClick={() => toggle('autoDeleteOriginal')} className="transition-transform active:scale-75">
                  {settings.autoDeleteOriginal ? (
                    <ToggleRight className="w-10 h-10 text-red-500 fill-red-500/10" />
                  ) : (
                    <ToggleLeft className="w-10 h-10 text-slate-300 dark:text-zinc-700" />
                  )}
                </button>
             </div>
          </div>
        </section>

        {/* Defaults Section */}
        <section className="bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200 dark:border-zinc-800 p-6 shadow-sm">
           <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-5">Quality Preset Defaults</h3>
           <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[QualityPreset.ULTRA, QualityPreset.HIGH, QualityPreset.MEDIUM, QualityPreset.FAST].map((q) => (
                <button
                  key={q}
                  onClick={() => setSettings((prev) => ({ ...prev, defaultQuality: q }))}
                  className={`p-4 rounded-2xl border-2 text-center transition-all active:scale-95 ${
                    settings.defaultQuality === q 
                      ? 'border-kiwami-500 bg-kiwami-500/5 text-kiwami-600 dark:text-kiwami-400' 
                      : 'border-slate-50 dark:border-zinc-800 hover:border-slate-200 dark:hover:border-zinc-700'
                  }`}
                >
                  <div className="text-sm font-black">{q}</div>
                  <div className="text-[10px] text-slate-400 mt-1.5 font-bold uppercase tracking-tight">
                    {q === QualityPreset.ULTRA ? 'Lossless' : q === QualityPreset.HIGH ? 'High Quality' : 'Performance'}
                  </div>
                </button>
              ))}
           </div>
        </section>

        {/* Status Dashboard */}
        <div className="p-4 bg-kiwami-500/5 border border-kiwami-500/10 rounded-2xl flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-kiwami-500 flex items-center justify-center shrink-0 shadow-lg shadow-kiwami-500/20">
            <ShieldCheck className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold text-kiwami-700 dark:text-kiwami-300">
              Kiwami Engine Status: <span className="text-green-500">READY</span>
            </p>
            <p className="text-[10px] text-kiwami-600/60 dark:text-kiwami-300/60">
              Acceleration enabled. Paths validated. Converters synchronized.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
