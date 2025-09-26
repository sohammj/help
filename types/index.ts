
export interface User {
  id: string;
  name: string;
  age: number;
  gender: 'M' | 'F' | 'Other';
  state: string;
  district: string;
  avatarUrl?: string;
  isGuest: boolean;
  createdAt: string;
}

export interface Challenge {
  id: string;
  title: string;
  kind: 'vertical_jump' | 'situps' | 'shuttle_run' | 'endurance_run';
  icon: string;
  status: 'not_started' | 'in_progress' | 'completed';
  bestScore?: number;
  bestBadge?: 'bronze' | 'silver' | 'gold';
  unit: string;
}

export interface VideoAnalysisData {
  form: number; // Form score percentage (0-100)
  reps?: number; // Number of repetitions detected
  sets?: number; // Number of sets
  suggestions: string[]; // AI-generated suggestions
  confidence: number; // Analysis confidence (0-1)
  videoAnalysisUri?: string; // URI to analyzed video from server
}

export interface Attempt {
  id: string;
  userId: string;
  challengeId: string;
  recordedAt: string;
  resultNumber: number;
  unit: string;
  confidence: number; // 0-1
  cheatSuspect: boolean;
  videoUri?: string; // URI to recorded/uploaded video
  gpsTrace?: any; // For endurance run
  analysisData?: VideoAnalysisData; // AI analysis results
}

export interface Badge {
  id: string;
  challengeId: string;
  tier: 'bronze' | 'silver' | 'gold';
  earnedAt?: string;
}

export interface AppConfig {
  mode: 'demo' | 'guest' | 'real';
  language: 'en' | 'hi';
}
