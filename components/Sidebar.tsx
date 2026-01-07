
import React from 'react';
import { 
  LayoutDashboard, 
  ListMusic, 
  History, 
  Settings, 
  Zap,
  Box
} from 'lucide-react';

interface SidebarProps {
  activeTab: 'dashboard' | 'queue' | 'history' | 'settings';
  setActiveTab: (tab: 'dashboard' | 'queue' | 'history' | 'settings') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const items = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'queue', label: 'Conversion Queue', icon: ListMusic },
    { id: 'history', label: 'History Log', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-20 md:w-64 flex flex-col bg-white dark:bg-zinc-900 border-r border-slate-200 dark:border-zinc-800 h-full">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-kiwami-400 to-kiwami-600 flex items-center justify-center shadow-lg shadow-kiwami-500/20">
          <Zap className="text-white w-6 h-6 fill-current" />
        </div>
        <div className="hidden md:block">
          <h1 className="font-bold text-lg tracking-tight">Kiwami</h1>
          <p className="text-[10px] uppercase tracking-widest text-kiwami-500 font-bold">Converter</p>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1 mt-4">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 group ${
                isActive 
                  ? 'bg-kiwami-50 text-kiwami-600 dark:bg-kiwami-500/10 dark:text-kiwami-400 font-medium' 
                  : 'text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800/50'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'scale-110' : 'group-hover:scale-110 transition-transform'}`} />
              <span className="hidden md:block">{item.label}</span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-kiwami-500 hidden md:block" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 mt-auto border-t border-slate-200 dark:border-zinc-800">
        <div className="hidden md:flex flex-col gap-1 p-3 bg-kiwami-50 dark:bg-kiwami-500/5 rounded-xl border border-kiwami-100 dark:border-kiwami-500/10">
          <div className="flex items-center gap-2 text-kiwami-600 dark:text-kiwami-400 font-semibold text-xs">
            <Box className="w-3 h-3" />
            <span>Kiwami Core v1.0.4</span>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-zinc-500">Optimized for speed</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
