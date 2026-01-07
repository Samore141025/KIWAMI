
import React, { useState, useRef } from 'react';
// Added PlusCircle to the imports from lucide-react
import { Search, Sun, Moon, Bell, HelpCircle, X, Check, PlusCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Notification } from '../App';

interface HeaderProps {
  activeTab: string;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  profilePic: string;
  onProfilePicChange: (url: string) => void;
  notifications: Notification[];
  setNotifications: (notifs: Notification[]) => void;
}

const Header: React.FC<HeaderProps> = ({ 
  activeTab, 
  isDarkMode, 
  setIsDarkMode, 
  profilePic, 
  onProfilePicChange,
  notifications,
  setNotifications
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const profileInputRef = useRef<HTMLInputElement>(null);
  const unreadCount = notifications.filter(n => !n.read).length;

  const handleProfileClick = () => {
    profileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onProfilePicChange(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    setShowNotifications(false);
  };

  return (
    <header className="h-16 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between px-8 bg-white/50 dark:bg-zinc-950/50 backdrop-blur-sm z-30 sticky top-0">
      <input 
        type="file" 
        ref={profileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileChange} 
      />

      <div className="flex items-center gap-4 flex-1">
        <div className="relative group w-full max-w-md hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-kiwami-500 transition-colors" />
          <input 
            type="text" 
            placeholder="Search tasks, files, logs... (Cmd+K)" 
            className="w-full bg-slate-100 dark:bg-zinc-900 border-none rounded-full py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-kiwami-500 transition-all outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Notifications */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className={`p-2 rounded-lg transition-colors relative ${showNotifications ? 'bg-kiwami-50 text-kiwami-600 dark:bg-kiwami-500/10' : 'text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800'}`}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-zinc-950" />
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowNotifications(false)} />
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-80 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-2xl z-20 overflow-hidden"
                >
                  <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                    <span className="text-sm font-black uppercase tracking-wider text-slate-400">Activity Feed</span>
                    {notifications.length > 0 && (
                      <button onClick={clearAllNotifications} className="text-[10px] font-bold text-kiwami-500 hover:underline">Clear All</button>
                    )}
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-12 text-center text-slate-400">
                        <Check className="w-8 h-8 mx-auto mb-2 stroke-[1px]" />
                        <p className="text-xs font-bold">All caught up!</p>
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n.id} 
                          className={`p-4 border-b border-slate-50 dark:border-zinc-800 last:border-0 hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors group relative ${!n.read ? 'bg-kiwami-50/30 dark:bg-kiwami-500/5' : ''}`}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="text-xs font-black">{n.title}</h4>
                            <span className="text-[9px] text-slate-400 font-bold uppercase">{new Date(n.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 line-clamp-2 leading-relaxed">{n.message}</p>
                          {!n.read && (
                            <button 
                              onClick={() => toggleRead(n.id)}
                              className="absolute right-4 bottom-4 opacity-0 group-hover:opacity-100 p-1 bg-white dark:bg-zinc-800 rounded shadow-sm border border-slate-200 dark:border-zinc-700 hover:text-green-500 transition-all"
                            >
                              <Check className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
        
        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="p-2 text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800 rounded-lg transition-colors"
        >
          {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        <div className="w-px h-6 bg-slate-200 dark:bg-zinc-800 mx-1" />

        <button 
          onClick={handleProfileClick}
          className="group relative flex items-center justify-center"
        >
          <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-zinc-800 flex items-center justify-center overflow-hidden border-2 border-transparent group-hover:border-kiwami-500 transition-all shadow-inner">
            <img src={profilePic} alt="Profile" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <PlusCircle className="w-4 h-4 text-white" />
            </div>
          </div>
        </button>
      </div>
    </header>
  );
};

export default Header;