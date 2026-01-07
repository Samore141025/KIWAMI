
import React, { useState, useMemo } from 'react';
import { Download, Filter, Trash2, ExternalLink, Calendar, Search, FileText } from 'lucide-react';
import { HistoryItem, ConversionStatus } from '../types';

interface HistoryViewProps {
  history: HistoryItem[];
  onClearHistory: () => void;
}

const HistoryView: React.FC<HistoryViewProps> = ({ history, onClearHistory }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredHistory = useMemo(() => {
    return history.filter(item => 
      item.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.fromFormat.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.toFormat.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [history, searchQuery]);

  const stats = useMemo(() => {
    const totalSize = history.reduce((acc, curr) => acc + curr.size, 0);
    return [
      { label: 'Total Converted', val: history.length.toLocaleString(), color: 'text-kiwami-500' },
      { label: 'Success Rate', val: '100%', color: 'text-green-500' },
      { label: 'Recent Activity', val: history.length > 0 ? new Date(history[0].timestamp).toLocaleDateString() : 'N/A', color: 'text-blue-500' },
      { label: 'Data Managed', val: `${(totalSize / 1024 / 1024).toFixed(1)} MB`, color: 'text-amber-500' },
    ];
  }, [history]);

  const handleExportCSV = () => {
    if (history.length === 0) return;
    const headers = ['Timestamp', 'File Name', 'From', 'To', 'Size(bytes)', 'Status'];
    const rows = history.map(h => [
      new Date(h.timestamp).toISOString(),
      h.fileName,
      h.fromFormat,
      h.toFormat,
      h.size,
      h.status
    ]);
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `kiwami_history_${new Date().getTime()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Conversion History</h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400">Review all your previous transformations.</p>
        </div>
        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <button 
              onClick={onClearHistory}
              className="px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
            >
              Clear Logs
            </button>
          )}
          <button 
            onClick={handleExportCSV}
            disabled={history.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-kiwami-600 text-white rounded-lg text-xs font-bold hover:bg-kiwami-700 shadow-lg shadow-kiwami-600/20 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-slate-200 dark:border-zinc-800">
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">{stat.label}</p>
            <p className={`text-xl font-black ${stat.color}`}>{stat.val}</p>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex items-center gap-4">
           <div className="relative flex-1">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
             <input 
               type="text" 
               placeholder="Search by file name or format..." 
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="w-full bg-slate-50 dark:bg-zinc-800 border-none rounded-lg py-2 pl-9 pr-4 text-xs font-medium focus:ring-2 focus:ring-kiwami-500 outline-none transition-all"
             />
           </div>
        </div>

        <div className="overflow-x-auto">
           <table className="w-full text-left">
             <thead className="bg-slate-50 dark:bg-zinc-800/50 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-zinc-800">
               <tr>
                 <th className="px-6 py-4">Timestamp</th>
                 <th className="px-6 py-4">Original File</th>
                 <th className="px-6 py-4">Action</th>
                 <th className="px-6 py-4">Result</th>
                 <th className="px-6 py-4"></th>
               </tr>
             </thead>
             <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
               {filteredHistory.length === 0 ? (
                 <tr>
                   <td colSpan={5} className="py-20 text-center">
                     <div className="flex flex-col items-center gap-3 text-slate-400">
                       {history.length === 0 ? <Calendar className="w-10 h-10 stroke-[1px]" /> : <Search className="w-10 h-10 stroke-[1px]" />}
                       <p className="text-sm font-semibold">
                         {history.length === 0 ? "No history recorded yet" : "No results match your search"}
                       </p>
                     </div>
                   </td>
                 </tr>
               ) : (
                 filteredHistory.map(item => (
                   <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors text-sm">
                      <td className="px-6 py-4 text-slate-500 font-mono text-xs whitespace-nowrap">
                        {new Date(item.timestamp).toLocaleDateString()} {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-6 py-4 font-semibold truncate max-w-[200px]">{item.fileName}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded text-[10px] font-bold text-slate-500 border border-slate-200 dark:border-zinc-700">
                            {item.fromFormat}
                          </span>
                          <span className="text-slate-300">→</span>
                          <span className="bg-kiwami-50 dark:bg-kiwami-500/10 px-2 py-0.5 rounded text-[10px] font-bold text-kiwami-600 dark:text-kiwami-400 border border-kiwami-100 dark:border-kiwami-500/10">
                            {item.toFormat}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${item.status === ConversionStatus.COMPLETED ? 'bg-green-500' : 'bg-red-500'}`} />
                          <span className="text-xs font-medium">{item.status}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="p-2 text-slate-300 hover:text-kiwami-500 transition-colors">
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </td>
                   </tr>
                 ))
               )}
             </tbody>
           </table>
        </div>
      </div>
    </div>
  );
};

export default HistoryView;
