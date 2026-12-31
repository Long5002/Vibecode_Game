export type GameMode = '18' | '36' | 'ASIAN';

export type ScreenState = 'HOME' | 'PLAYING' | 'PAUSED' | 'RESULT';

export interface AsianGoal {
  pick: number;
  slippers: number;
  label: string;
}

export type ModeGoal = number | AsianGoal;

export interface HouseInfo {
  id: number;
  name: string;
  roofTone: string;
  hasLantern: boolean;
  subtitle: string;
}

export interface SlipperItem {
  id: string;
  name: string;
  color: string;
  accent: string;
  kind: 'toong' | 'lao' | 'sneaker' | 'quaihau' | 'camap' | 'bong';
}

export interface PocketItem {
  id: string;
  name: string;
  shortLabel: string;
  color: string;
  accent: string;
  kind: 'wallet' | 'phone' | 'ring' | 'watch' | 'earbuds' | 'chain';
}

export interface GameResult {
  mode: GameMode;
  won: boolean;
  goalLabel: string;
  goalKey: string;
  pickCount: number;
  slipperCount: number;
  targetPick: number;
  targetSlippers: number;
  strikesUsed: number;
  maxAlert: number;
  elapsedSeconds: number;
  titleEarned: string;
  titleSub: string;
  unlockedEasterEggNow: boolean;
  reason?: string;
}

export interface SavedProgress {
  completed36: Record<'9' | '12' | '18', boolean>;
  completed18: Record<'6' | '9' | '12', boolean>;
  completedAsian: Record<'3/6' | '6/12' | '9/18', boolean>;
  easterEggUnlocked: boolean;
  unlockedTitles: string[];
  totalWins: number;
  totalLosses: number;
  bestAlertWin: number | null;
  muted: boolean;
}

export interface HudSnapshot {
  alert: number;
  baselineAlert: number;
  strikesLeft: number;
  pickCount: number;
  slipperCount: number;
  targetPick: number;
  targetSlippers: number;
  elapsedSeconds: number;
  statusMessage: string;
  statusTone: 'neutral' | 'warn' | 'danger' | 'success';
  sirenTrigger: number;
}
