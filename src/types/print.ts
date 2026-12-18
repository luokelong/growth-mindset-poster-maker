export type PaperSize = 'letter' | 'a4';

export interface PaperConfig {
  id: PaperSize;
  shortLabel: string;
  label: string;
  widthPt: number;
  heightPt: number;
  marginPt: number;
}

export type ThemeId =
  | 'ink-saver'
  | 'vintage-boho'
  | 'soft-morandi'
  | 'classic-navy';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  isPro: boolean;
  swatchClasses: [string, string, string];
}

export type PosterId =
  | 'i-am'
  | 'hard-things'
  | 'growth-chart'
  | 'mistakes-proof'
  | 'okay-books'
  | 'progress-perfection';

export type PresetId =
  | 'classic-classroom'
  | 'kids-nursery'
  | 'teens-study'
  | 'home-office';

export interface GrowthMindsetPair {
  fixed: string;
  growth: string;
}

export interface PosterCopyData {
  iAmLines: string[];
  hardThingsLines: string[];
  growthHeading: string;
  growthSubtitle: string;
  growthPairs: GrowthMindsetPair[];
  mistakesLines: [string, string, string, string, string];
  okayHeading: string;
  okayBooks: string[];
  progressTop: string;
  progressMiddle: string;
  progressBottom: string;
}

export type HostTier = 'free' | 'pro';

export interface HostContext {
  tier: HostTier;
  remainingQuota: number;
}

export interface ExportMeta {
  pageSize: PaperSize;
  widthPt: number;
  heightPt: number;
  filename: string;
  isProTheme: boolean;
  requestId?: string;
}

export interface ExportPayload extends ExportMeta {
  requestId: string;
  svgs: string[];
}

export type ExportMode = 'ios' | 'android' | 'iframe' | 'standalone';

export interface ExportResult {
  mode: ExportMode;
  requestId: string;
  pageCount: number;
  totalBytes: number;
  payload: ExportPayload;
}

export type ExportCompleteStatus = 'success' | 'error' | 'cancelled';

export interface ExportCompleteEvent {
  requestId?: string;
  status: ExportCompleteStatus;
  message?: string;
}

export interface ToastNotice {
  id: number;
  title: string;
  detail: string;
  tone: 'success' | 'info' | 'error';
}
