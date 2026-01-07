
export enum FileCategory {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  AUDIO = 'AUDIO',
  DOCUMENT = 'DOCUMENT',
  OTHER = 'OTHER'
}

export enum ConversionStatus {
  IDLE = 'IDLE',
  QUEUED = 'QUEUED',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED'
}

export enum QualityPreset {
  ULTRA = 'ULTRA',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  FAST = 'FAST'
}

export interface FileInfo {
  id: string;
  path: string;
  name: string;
  size: number;
  extension: string;
  category: FileCategory;
  thumbnail?: string;
  previewUrl?: string; // Stores the actual data URL of the source file
}

export interface ConversionJob {
  id: string;
  file: FileInfo;
  targetFormat: string;
  quality: QualityPreset;
  status: ConversionStatus;
  progress: number;
  outputDir?: string;
  error?: string;
  timestamp: number;
}

export interface UserSettings {
  basePath: string;
  autoDeleteOriginal: boolean;
  smartFolders: boolean;
  theme: 'light' | 'dark';
  defaultQuality: QualityPreset;
  watchFolders: string[];
  hardwareAcceleration: boolean;
}

export interface HistoryItem {
  id: string;
  fileName: string;
  fromFormat: string;
  toFormat: string;
  status: ConversionStatus;
  timestamp: number;
  size: number;
}
