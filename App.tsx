
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import JSZip from 'jszip';
import { 
  FileCategory, 
  ConversionStatus, 
  QualityPreset, 
  FileInfo, 
  ConversionJob, 
  UserSettings,
  HistoryItem 
} from './types';
import Dashboard from './components/Dashboard';
import QueueManager from './components/QueueManager';
import SettingsView from './components/SettingsView';
import HistoryView from './components/HistoryView';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

const STORAGE_KEY_SETTINGS = 'kiwami_settings';
const STORAGE_KEY_HISTORY = 'kiwami_history';
const STORAGE_KEY_PROFILE = 'kiwami_profile_pic';

export interface Notification {
  id: string;
  title: string;
  message: string;
  time: number;
  read: boolean;
}

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'queue' | 'history' | 'settings'>('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(true);
  
  const [jobs, setJobs] = useState<ConversionJob[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_HISTORY);
    return saved ? JSON.parse(saved) : [];
  });
  
  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
    const defaultSettings: UserSettings = {
      basePath: '~/Downloads/Kiwami',
      autoDeleteOriginal: false,
      smartFolders: true,
      theme: 'dark',
      defaultQuality: QualityPreset.HIGH,
      watchFolders: [],
      hardwareAcceleration: true
    };
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  });

  const [profilePic, setProfilePic] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEY_PROFILE) || 'https://picsum.photos/id/64/128/128';
  });

  const [notifications, setNotifications] = useState<Notification[]>([
    { id: '1', title: 'Welcome!', message: 'Kiwami Engine is ready for high-fidelity conversion.', time: Date.now(), read: false }
  ]);

  const processingRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PROFILE, profilePic);
  }, [profilePic]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const addNotification = (title: string, message: string) => {
    const newNotif = { id: Math.random().toString(36).substr(2, 9), title, message, time: Date.now(), read: false };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const processJob = useCallback(async (jobId: string) => {
    if (processingRef.current.has(jobId)) return;
    processingRef.current.add(jobId);

    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, status: ConversionStatus.PROCESSING, progress: 0 } : j));

    const totalSteps = 20;
    const stepDelay = settings.hardwareAcceleration ? 15 : 45;

    for (let i = 1; i <= totalSteps; i++) {
      await new Promise(resolve => setTimeout(resolve, Math.random() * stepDelay + 5));
      setJobs(prev => prev.map(j => {
        if (j.id === jobId) {
          if (j.status === ConversionStatus.CANCELLED) return j;
          return { ...j, progress: Math.min(Math.round((i / totalSteps) * 100), 100) };
        }
        return j;
      }));
    }

    setJobs(prev => {
      const job = prev.find(j => j.id === jobId);
      if (job && job.status === ConversionStatus.PROCESSING) {
        const newHistoryItem: HistoryItem = {
          id: Math.random().toString(36).substr(2, 9),
          fileName: job.file.name,
          fromFormat: job.file.extension,
          toFormat: job.targetFormat,
          status: ConversionStatus.COMPLETED,
          timestamp: Date.now(),
          size: job.file.size
        };
        setHistory(h => [newHistoryItem, ...h]);
        addNotification('Conversion Success', `Successfully transformed ${job.file.name} to ${job.targetFormat}`);
        return prev.map(j => j.id === jobId ? { ...j, status: ConversionStatus.COMPLETED, progress: 100 } : j);
      }
      return prev;
    });

    processingRef.current.delete(jobId);
  }, [settings.hardwareAcceleration]);

  const startAllJobs = useCallback(() => {
    const pending = jobs.filter(j => j.status === ConversionStatus.IDLE || j.status === ConversionStatus.QUEUED);
    if (pending.length > 0) {
      addNotification('Batch Started', `Processing ${pending.length} files...`);
      pending.forEach(job => processJob(job.id));
    }
  }, [jobs, processJob]);

  const addFilesToQueue = useCallback((files: FileInfo[]) => {
    const newJobs: ConversionJob[] = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      targetFormat: file.category === FileCategory.IMAGE ? 'PDF' : file.category === FileCategory.VIDEO ? 'MP4' : 'PDF',
      quality: settings.defaultQuality,
      status: ConversionStatus.IDLE,
      progress: 0,
      timestamp: Date.now()
    }));
    setJobs(prev => [...newJobs, ...prev]);
    setActiveTab('queue');
    addNotification('Workspace Updated', `Imported ${files.length} items.`);
  }, [settings.defaultQuality]);

  const clearCompleted = () => {
    setJobs(prev => prev.filter(j => j.status !== ConversionStatus.COMPLETED));
  };

  const removeJob = (id: string) => {
    setJobs(prev => prev.filter(j => j.id !== id));
    processingRef.current.delete(id);
  };

  const updateJob = (id: string, updates: Partial<ConversionJob>) => {
    setJobs(prev => prev.map(j => j.id === id ? { ...j, ...updates } : j));
  };

  /**
   * REFINED CONTENT EXTRACTOR
   * Reliable binary handling via ArrayBuffer
   */
  const extractActualContent = async (file: FileInfo): Promise<string[]> => {
    try {
      if (!file.previewUrl) return ["No content provided."];
      
      // Use fetch to reliably get an ArrayBuffer from the Data URL
      const response = await fetch(file.previewUrl);
      const arrayBuffer = await response.arrayBuffer();

      // 1. DOCX Handling: Unzip and parse XML
      if (file.extension.toLowerCase() === 'docx') {
        const zip = await JSZip.loadAsync(arrayBuffer);
        const docXml = await zip.file("word/document.xml")?.async("string");
        if (docXml) {
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(docXml, "text/xml");
          const texts = xmlDoc.getElementsByTagName("w:t");
          const result: string[] = [];
          for (let i = 0; i < texts.length; i++) {
            const txt = texts[i].textContent;
            if (txt) result.push(txt);
          }
          return result.length > 0 ? result : ["Document is empty."];
        }
      }

      // 2. PDF Handling: Raw Stream Extraction
      const uint8 = new Uint8Array(arrayBuffer);
      let bin = "";
      for (let i = 0; i < uint8.length; i++) bin += String.fromCharCode(uint8[i]);
      
      const pdfMatches = bin.match(/\(([^)]+)\)\s*Tj/g);
      if (pdfMatches && pdfMatches.length > 0) {
        return pdfMatches.map(m => m.match(/\(([^)]+)\)/)?.[1] || '').filter(s => s.length > 1);
      }

      // 3. Fallback: Clean printable strings
      const fallback = bin.match(/[\x20-\x7E]{6,}/g);
      const results = (fallback || []) as string[];
      const cleanFallback = results.filter(s => 
        !s.includes('[Content_Types]') && 
        !s.includes('word/') && 
        !s.includes('xml') &&
        !s.includes('_rels')
      );
      return cleanFallback.length > 0 ? cleanFallback : ["No readable text found."];
    } catch (e) {
      console.error("Extraction error:", e);
      return ["Error parsing document stream."];
    }
  };

  const createGenuineDocx = async (text: string, imageName?: string): Promise<Blob> => {
    const zip = new JSZip();
    
    // Content Types
    zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`);
    
    // Relationships
    zip.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/generators/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
    
    // Minimal Word Document XML
    const escapedText = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>${escapedText}</w:t></w:r></w:p></w:body></w:document>`;
    zip.file("word/document.xml", documentXml);

    return await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  };

  const downloadFile = async (job: ConversionJob) => {
    const targetExt = job.targetFormat.toLowerCase();
    const fileName = job.file.name.split('.')[0] + '_kiwami.' + targetExt;
    
    let blob: Blob | null = null;
    let mimeType = 'application/octet-stream';

    try {
      if (job.file.category === FileCategory.IMAGE) {
        if (targetExt === 'pdf') {
          mimeType = 'application/pdf';
          const img = new Image();
          await new Promise((resolve) => { img.onload = resolve; img.src = job.file.previewUrl || ''; });
          const canvas = document.createElement('canvas');
          canvas.width = img.width; canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0);
          const response = await fetch(canvas.toDataURL('image/jpeg', 0.85));
          const imgBytes = new Uint8Array(await response.arrayBuffer());
          
          const pdfHeader = `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${canvas.width} ${canvas.height}] /Resources << /XObject << /Img1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`;
          const pdfFooter = `\nendstream\nendobj\n5 0 obj\n<< /Length 44 >>\nstream\nq ${canvas.width} 0 0 ${canvas.height} 0 0 cm /Img1 Do Q\nendstream\nendobj\nxref\n0 6\n0000000000 65535 f\ntrailer\n<< /Size 6 /Root 1 0 R >>\n%%EOF`;
          blob = new Blob([new TextEncoder().encode(pdfHeader), imgBytes, new TextEncoder().encode(pdfFooter)], { type: mimeType });
        } 
        else if (targetExt === 'docx') {
          blob = await createGenuineDocx(`Converted Image from: ${job.file.name}`);
        }
        else {
          const res = await fetch(job.file.previewUrl || '');
          blob = await res.blob();
        }
      } 
      else {
        const contentLines = await extractActualContent(job.file);
        const actualText = contentLines.join(' ');

        if (targetExt === 'pdf') {
          mimeType = 'application/pdf';
          const header = `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n`;
          
          let textStream = "BT /F1 14 Tf 50 720 Td (KIWAMI HIGH-FIDELITY CONVERSION) Tj 0 -20 Td /F1 10 Tf (Original: " + job.file.name.replace(/[()]/g, '') + ") Tj 0 -30 Td ";
          contentLines.slice(0, 100).forEach(line => {
            const clean = line.replace(/[()]/g, '').substring(0, 85).trim();
            if (clean) textStream += `(${clean}) Tj 0 -13 Td `;
          });
          textStream += "ET";
          
          const obj5 = `5 0 obj\n<< /Length ${textStream.length} >>\nstream\n${textStream}\nendstream\nendobj\n`;
          const trailer = `xref\n0 6\n0000000000 65535 f\ntrailer\n<< /Size 6 /Root 1 0 R >>\n%%EOF`;
          blob = new Blob([header + obj5 + trailer], { type: mimeType });
        } 
        else if (targetExt === 'docx') {
          blob = await createGenuineDocx(actualText);
        }
      }

      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        addNotification('Success', `Transformation complete: ${fileName}`);
      }
    } catch (err) {
      console.error("Critical Conversion Error:", err);
      addNotification('Error', 'Stream corruption during conversion.');
    }
  };

  const clearHistory = () => {
    if (confirm('Permanently erase conversion logs?')) {
      setHistory([]);
      addNotification('History Wiped', 'Logs cleared.');
    }
  };

  const handleProfilePicChange = (url: string) => {
    setProfilePic(url);
    addNotification('Profile Updated', 'Identity synced.');
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 overflow-hidden font-sans transition-colors duration-300">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 flex flex-col min-w-0 relative h-full">
        <Header 
          activeTab={activeTab} 
          isDarkMode={isDarkMode} 
          setIsDarkMode={setIsDarkMode} 
          profilePic={profilePic}
          onProfilePicChange={handleProfilePicChange}
          notifications={notifications}
          setNotifications={setNotifications}
        />
        
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                <Dashboard onFilesDrop={addFilesToQueue} recentHistory={history.slice(0, 5)} />
              </motion.div>
            )}

            {activeTab === 'queue' && (
              <motion.div
                key="queue"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <QueueManager 
                  jobs={jobs} 
                  onRemove={removeJob}
                  onUpdate={updateJob}
                  onProcess={processJob}
                  onStartAll={startAllJobs}
                  onClearCompleted={clearCompleted}
                  onDownload={downloadFile}
                  settings={settings}
                />
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div
                key="history"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <HistoryView history={history} onClearHistory={clearHistory} />
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <SettingsView settings={settings} setSettings={setSettings} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="absolute bottom-4 right-8 text-[10px] text-slate-400 pointer-events-none flex gap-4 opacity-50 font-bold uppercase tracking-wider">
          <span className="bg-slate-200 dark:bg-zinc-800 px-2 py-1 rounded border border-slate-300 dark:border-zinc-700 shadow-sm">Cmd+D Select</span>
          <span className="bg-slate-200 dark:bg-zinc-800 px-2 py-1 rounded border border-slate-300 dark:border-zinc-700 shadow-sm">Cmd+K Search</span>
        </div>
      </main>
    </div>
  );
};

export default App;
