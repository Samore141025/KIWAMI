
import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, ImageIcon, Video, Music, ArrowRight, History, Sparkles, PlusCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { FileCategory, FileInfo, HistoryItem } from '../types';

interface DashboardProps {
  onFilesDrop: (files: FileInfo[]) => void;
  recentHistory: HistoryItem[];
}

const Dashboard: React.FC<DashboardProps> = ({ onFilesDrop, recentHistory }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentFilter, setCurrentFilter] = useState<string>('*');

  const processFiles = async (rawFiles: FileList | File[]) => {
    const processedFiles: FileInfo[] = await Promise.all(
      Array.from(rawFiles).map(async (file) => {
        const previewUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          // For images, we get the data. For others, we get a placeholder but valid header
          reader.readAsDataURL(file);
        });

        return {
          id: Math.random().toString(36).substr(2, 9),
          path: (file as any).path || file.name,
          name: file.name,
          size: file.size,
          extension: file.name.split('.').pop()?.toUpperCase() || '',
          category: getCategory(file.name),
          previewUrl: previewUrl
        };
      })
    );
    onFilesDrop(processedFiles);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(e.target.files);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const getCategory = (filename: string): FileCategory => {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp'].includes(ext || '')) return FileCategory.IMAGE;
    if (['mp4', 'mkv', 'avi', 'mov', 'wmv'].includes(ext || '')) return FileCategory.VIDEO;
    if (['mp3', 'wav', 'aac', 'flac'].includes(ext || '')) return FileCategory.AUDIO;
    if (['pdf', 'docx', 'txt', 'csv'].includes(ext || '')) return FileCategory.DOCUMENT;
    return FileCategory.OTHER;
  };

  const triggerSelect = (acceptFilter: string = '*') => {
    setCurrentFilter(acceptFilter);
    setTimeout(() => {
      fileInputRef.current?.click();
    }, 10);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        multiple 
        accept={currentFilter} 
        onChange={handleFileChange} 
      />

      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-500 dark:from-white dark:to-zinc-500 text-center sm:text-left">Kiwami Transformer</h2>
        <p className="text-slate-500 dark:text-zinc-400 font-medium italic text-center sm:text-left">Professional-grade file conversion. Powered by the Kiwami Engine.</p>
      </div>

      <motion.div 
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files) {
            processFiles(e.dataTransfer.files);
          }
        }}
        onClick={() => triggerSelect('*')}
        className={`relative group h-80 rounded-[40px] border-2 border-dashed transition-all duration-500 flex flex-col items-center justify-center overflow-hidden bg-white dark:bg-zinc-900/50 cursor-pointer ${
          isDragging 
            ? 'border-kiwami-500 bg-kiwami-500/5 scale-[0.98]' 
            : 'border-slate-200 dark:border-zinc-800 hover:border-kiwami-400 hover:bg-slate-50 dark:hover:bg-zinc-900 shadow-xl shadow-slate-200/50 dark:shadow-none'
        }`}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-kiwami-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        <div className={`p-6 rounded-[24px] bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500 mb-6 transition-all duration-300 ${isDragging ? 'scale-110 text-kiwami-500 bg-kiwami-500/20 shadow-2xl' : 'group-hover:scale-105 group-hover:text-kiwami-400 group-hover:bg-kiwami-500/5'}`}>
          <UploadCloud className="w-16 h-16" />
        </div>
        <h3 className="text-2xl font-bold mb-2 tracking-tight">Drop files to convert</h3>
        <p className="text-slate-400 dark:text-zinc-500 text-sm mb-8">High-fidelity conversion for all formats</p>
        <div className="relative z-10 bg-kiwami-600 hover:bg-kiwami-700 text-white px-10 py-4 rounded-2xl font-black text-sm tracking-wide transition-all shadow-2xl shadow-kiwami-600/30 active:scale-95 flex items-center gap-2">
          <PlusCircle className="w-4 h-4" />
          Select Files
        </div>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: ImageIcon, label: 'Images', color: 'text-blue-500', bg: 'bg-blue-500/10', formats: 'JPG, PNG, WEBP', filter: 'image/*' },
          { icon: Video, label: 'Video', color: 'text-purple-500', bg: 'bg-purple-500/10', formats: 'MP4, MKV, AVI', filter: 'video/*' },
          { icon: Music, label: 'Audio', color: 'text-pink-500', bg: 'bg-pink-500/10', formats: 'MP3, FLAC, WAV', filter: 'audio/*' },
          { icon: FileText, label: 'Docs', color: 'text-amber-500', bg: 'bg-amber-500/10', formats: 'PDF, DOCX, TXT', filter: '.pdf,.docx,.txt,.csv' },
        ].map((item, idx) => (
          <button 
            key={idx} 
            onClick={() => triggerSelect(item.filter)}
            className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-5 rounded-3xl hover:border-kiwami-400 dark:hover:border-kiwami-500/30 hover:shadow-lg transition-all group text-left outline-none focus:ring-2 focus:ring-kiwami-500"
          >
            <div className={`w-12 h-12 ${item.bg} ${item.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
              <item.icon className="w-6 h-6" />
            </div>
            <div className="font-bold text-sm mb-1">{item.label}</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{item.formats}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
