
import React from 'react';
import { 
  Play, 
  Pause, 
  Trash2, 
  Settings2,
  FileIcon,
  Layers, 
  Loader2,
  MoreVertical,
  CheckCircle,
  AlertCircle,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ConversionJob, ConversionStatus, QualityPreset, UserSettings } from '../types';

interface QueueManagerProps {
  jobs: ConversionJob[];
  onRemove: (id: string) => void;
  onUpdate: (id: string, updates: Partial<ConversionJob>) => void;
  onProcess: (id: string) => void;
  onStartAll: () => void;
  onClearCompleted: () => void;
  onDownload: (job: ConversionJob) => void;
  settings: UserSettings;
}

const QueueManager: React.FC<QueueManagerProps> = ({ 
  jobs, 
  onRemove, 
  onUpdate, 
  onProcess, 
  onStartAll, 
  onClearCompleted, 
  onDownload,
  settings 
}) => {
  const isAnyProcessing = jobs.some(j => j.status === ConversionStatus.PROCESSING);
  const completedCount = jobs.filter(j => j.status === ConversionStatus.COMPLETED).length;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Conversion Queue</h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            {jobs.length} files in queue • {completedCount} completed
          </p>
        </div>
        <div className="flex items-center gap-2">
          {completedCount > 0 && (
            <button 
              onClick={onClearCompleted}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg transition-colors border border-transparent hover:border-slate-200 dark:hover:border-zinc-700"
            >
              Clear Completed
            </button>
          )}
          <button 
            disabled={jobs.length === 0 || isAnyProcessing}
            onClick={onStartAll}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg font-bold text-sm shadow-lg transition-all active:scale-95 ${
              isAnyProcessing 
              ? 'bg-slate-200 dark:bg-zinc-800 text-slate-500 cursor-not-allowed' 
              : 'bg-kiwami-600 text-white hover:bg-kiwami-700 shadow-kiwami-600/20'
            }`}
          >
            {isAnyProcessing ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Batch Processing...</>
            ) : (
              <><Play className="w-4 h-4" /> Start All</>
            )}
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-zinc-800/50 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                <th className="px-6 py-4">File Info</th>
                <th className="px-6 py-4">Target Format</th>
                <th className="px-6 py-4">Quality</th>
                <th className="px-6 py-4">Progress</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
              <AnimatePresence initial={false}>
                {jobs.map((job) => (
                  <motion.tr 
                    key={job.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="group hover:bg-slate-50/50 dark:hover:bg-zinc-800/30 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center relative transition-colors group-hover:bg-kiwami-50 dark:group-hover:bg-kiwami-500/10">
                          <FileIcon className="w-6 h-6 text-slate-400 group-hover:text-kiwami-500 transition-colors" />
                        </div>
                        <div className="min-w-0 max-w-[200px]">
                          <div className="text-sm font-semibold truncate text-slate-900 dark:text-zinc-100" title={job.file.name}>{job.file.name}</div>
                          <div className="text-[10px] text-slate-500 uppercase font-bold mt-0.5">{job.file.extension} • {(job.file.size / 1024 / 1024).toFixed(2)} MB</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <select 
                        disabled={job.status !== ConversionStatus.IDLE}
                        value={job.targetFormat}
                        onChange={(e) => onUpdate(job.id, { targetFormat: e.target.value })}
                        className="bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border-none rounded-lg px-2 py-1 text-xs font-bold outline-none focus:ring-1 focus:ring-kiwami-500 appearance-none cursor-pointer disabled:cursor-default"
                      >
                        {['MP4', 'MKV', 'WEBP', 'PNG', 'JPG', 'MP3', 'WAV', 'PDF', 'DOCX'].map(fmt => (
                          <option key={fmt} value={fmt}>{fmt}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <button 
                         disabled={job.status !== ConversionStatus.IDLE}
                         onClick={() => {
                           const presets = [QualityPreset.ULTRA, QualityPreset.HIGH, QualityPreset.MEDIUM, QualityPreset.FAST];
                           const currentIndex = presets.indexOf(job.quality);
                           const next = presets[(currentIndex + 1) % presets.length];
                           onUpdate(job.id, { quality: next });
                         }}
                         className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-all ${
                          job.quality === QualityPreset.ULTRA ? 'border-purple-200 text-purple-600 bg-purple-50 dark:bg-purple-500/10 dark:text-purple-400' :
                          job.quality === QualityPreset.HIGH ? 'border-blue-200 text-blue-600 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-400' :
                          'border-slate-200 text-slate-600 bg-slate-50 dark:bg-zinc-800 dark:text-zinc-400'
                        }`}
                      >
                        {job.quality}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-40 space-y-2">
                         <div className="flex items-center justify-between text-[10px] font-bold">
                            <span className={
                              job.status === ConversionStatus.COMPLETED ? 'text-green-500' :
                              job.status === ConversionStatus.PROCESSING ? 'text-kiwami-500' :
                              job.status === ConversionStatus.FAILED ? 'text-red-500' :
                              'text-slate-400'
                            }>
                              {job.status === ConversionStatus.IDLE ? 'Ready' : job.status}
                            </span>
                            {job.status === ConversionStatus.PROCESSING && <span className="text-kiwami-500">{job.progress}%</span>}
                         </div>
                         <div className="h-1.5 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${job.progress}%` }}
                              className={`h-full transition-colors ${
                                job.status === ConversionStatus.COMPLETED ? 'bg-green-500' :
                                job.status === ConversionStatus.FAILED ? 'bg-red-500' :
                                'bg-kiwami-500'
                              }`}
                            />
                         </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {job.status === ConversionStatus.COMPLETED && (
                          <button 
                            onClick={() => onDownload(job)}
                            className="p-1.5 text-slate-400 hover:text-green-500 hover:bg-green-50 dark:hover:bg-green-500/10 rounded-lg transition-all"
                            title="Download Converted File"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        )}
                        
                        {job.status === ConversionStatus.IDLE ? (
                          <button 
                            onClick={() => onProcess(job.id)}
                            className="p-1.5 text-slate-400 hover:text-kiwami-500 hover:bg-kiwami-50 dark:hover:bg-kiwami-500/10 rounded-lg transition-all"
                            title="Start Conversion"
                          >
                            <Play className="w-4 h-4 fill-current" />
                          </button>
                        ) : job.status === ConversionStatus.PROCESSING ? (
                          <div className="p-1.5 text-kiwami-500 animate-pulse">
                            <Loader2 className="w-4 h-4 animate-spin" />
                          </div>
                        ) : job.status === ConversionStatus.COMPLETED ? (
                          <div className="p-1.5 text-green-500">
                             <CheckCircle className="w-4 h-4" />
                          </div>
                        ) : null}
                        
                        <button 
                          onClick={() => onRemove(job.id)}
                          className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                          title="Remove from queue"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
              {jobs.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-24 text-center">
                    <div className="flex flex-col items-center gap-4 text-slate-400 dark:text-zinc-600">
                      <Layers className="w-12 h-12 stroke-[1.5px]" />
                      <div className="space-y-1">
                        <p className="text-sm font-semibold">Your queue is empty</p>
                        <p className="text-xs">Select files from the dashboard to transform them.</p>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {jobs.length > 0 && (
        <div className="bg-slate-100 dark:bg-zinc-900/50 border border-slate-200 dark:border-zinc-800 p-6 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
           <div className="flex items-center gap-8">
             <div className="flex flex-col">
               <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Est. Batch Size</span>
               <span className="text-sm font-black text-slate-900 dark:text-zinc-100">~{(jobs.reduce((acc, j) => acc + j.file.size, 0) / 1024 / 1024).toFixed(1)} MB</span>
             </div>
             <div className="flex flex-col">
               <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Current Output Target</span>
               <span className="text-sm font-bold text-kiwami-500 truncate max-w-[200px]" title={settings.basePath}>
                 {settings.basePath}{settings.smartFolders ? '/[Format]/' : ''}
               </span>
             </div>
           </div>
           
           <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400">Queue Items:</span>
              <div className="flex -space-x-2">
                 {jobs.slice(0, 4).map((j, i) => (
                   <div key={j.id} className="w-8 h-8 rounded-full border-2 border-white dark:border-zinc-900 bg-slate-200 dark:bg-zinc-800 flex items-center justify-center overflow-hidden shadow-sm">
                     <FileIcon className="w-3 h-3 text-slate-400" />
                   </div>
                 ))}
                 {jobs.length > 4 && (
                   <div className="w-8 h-8 rounded-full border-2 border-white dark:border-zinc-900 bg-kiwami-500 text-[10px] font-bold text-white flex items-center justify-center shadow-sm">
                     +{jobs.length - 4}
                   </div>
                 )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default QueueManager;
