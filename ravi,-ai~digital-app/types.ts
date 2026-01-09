
export type FileType = 'note' | 'pdf';

export type Language = 'en' | 'ur' | 'ar' | 'bn' | 'my';

export interface BaseFile {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  type: FileType;
  tags: string[];
}

export interface NotebookFile extends BaseFile {
  type: 'note';
  content: string;
  handwritingData?: string; // Base64 or JSON of drawing paths
}

export interface PdfFile extends BaseFile {
  type: 'pdf';
  blob: Blob;
  size: number;
  bookmarks: number[];
  currentPage: number;
  annotationData?: string; // Base64 dataURL of the annotation layer
}

export type LuminaFile = NotebookFile | PdfFile;

export enum ViewMode {
  HUB = 'hub',
  PDF = 'pdf',
  SETTINGS = 'settings',
  ADMIN = 'admin',
  CURRENCY = 'currency',
  CALCULATOR = 'calculator',
  ABOUT = 'about',
  DICTIONARY = 'dictionary',
  GRAMMAR = 'grammar',
  TRANSLATOR = 'translator',
  VERBS = 'verbs',
  PHRASES = 'phrases',
  QURAN = 'quran',
  TAJWEED = 'tajweed',
  LIBRARY = 'library',
  NOTE = 'note'
}
