
import { create } from 'zustand';
import { User, Challenge, Attempt, Badge, AppConfig } from '../types';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AppState {
  user: User | null;
  isAuthenticated: boolean;
  config: AppConfig;
  challenges: Challenge[];
  attempts: Attempt[];
  badges: Badge[];
  isInitialized: boolean;
  setUser: (user: User | null) => void;
  setAuthenticated: (authenticated: boolean) => void;
  setConfig: (config: AppConfig) => void;
  setChallenges: (challenges: Challenge[]) => void;
  setAttempts: (attempts: Attempt[]) => void;
  setBadges: (badges: Badge[]) => void;
  addAttempt: (attempt: Attempt) => void;
  updateChallenge: (challengeId: string, updates: Partial<Challenge>) => void;
  earnBadge: (badgeId: string) => void;
  logout: () => void;
  loadFromStorage: () => Promise<void>;
  saveToStorage: () => Promise<void>;
  initializeStore: () => void;
}

const STORAGE_KEYS = {
  USER: '@athlete_discovery_user',
  CONFIG: '@athlete_discovery_config',
  CHALLENGES: '@athlete_discovery_challenges',
  ATTEMPTS: '@athlete_discovery_attempts',
  BADGES: '@athlete_discovery_badges',
  AUTH: '@athlete_discovery_auth',
};

const defaultConfig: AppConfig = {
  mode: 'demo',
  language: 'en',
};

const defaultChallenges: Challenge[] = [
  {
    id: 'vertical_jump',
    title: 'Vertical Jump Challenge',
    kind: 'vertical_jump',
    icon: '🏃‍♂️',
    status: 'not_started',
    unit: 'cm',
  },
  {
    id: 'situps',
    title: 'Sit-ups Challenge',
    kind: 'situps',
    icon: '🏋️‍♂️',
    status: 'not_started',
    unit: 'reps',
  },
  {
    id: 'shuttle_run',
    title: 'Shuttle Run Challenge',
    kind: 'shuttle_run',
    icon: '🏃‍♀️',
    status: 'not_started',
    unit: 'seconds',
  },
  {
    id: 'endurance_run',
    title: 'Endurance Run Challenge',
    kind: 'endurance_run',
    icon: '🏅',
    status: 'not_started',
    unit: 'km',
  },
];

const defaultBadges: Badge[] = [
  // Vertical Jump badges
  { id: 'vj_bronze', challengeId: 'vertical_jump', tier: 'bronze' },
  { id: 'vj_silver', challengeId: 'vertical_jump', tier: 'silver' },
  { id: 'vj_gold', challengeId: 'vertical_jump', tier: 'gold' },
  // Sit-ups badges
  { id: 'su_bronze', challengeId: 'situps', tier: 'bronze' },
  { id: 'su_silver', challengeId: 'situps', tier: 'silver' },
  { id: 'su_gold', challengeId: 'situps', tier: 'gold' },
  // Shuttle Run badges
  { id: 'sr_bronze', challengeId: 'shuttle_run', tier: 'bronze' },
  { id: 'sr_silver', challengeId: 'shuttle_run', tier: 'silver' },
  { id: 'sr_gold', challengeId: 'shuttle_run', tier: 'gold' },
  // Endurance Run badges
  { id: 'er_bronze', challengeId: 'endurance_run', tier: 'bronze' },
  { id: 'er_silver', challengeId: 'endurance_run', tier: 'silver' },
  { id: 'er_gold', challengeId: 'endurance_run', tier: 'gold' },
];

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  config: defaultConfig,
  challenges: defaultChallenges,
  attempts: [],
  badges: defaultBadges,
  isInitialized: false,

  initializeStore: () => {
    console.log('Initializing store with default values');
    set({
      user: null,
      isAuthenticated: false,
      config: defaultConfig,
      challenges: defaultChallenges,
      attempts: [],
      badges: defaultBadges,
      isInitialized: true,
    });
  },

  setUser: (user) => {
    set({ user });
    get().saveToStorage();
  },

  setAuthenticated: (authenticated) => {
    set({ isAuthenticated: authenticated });
    get().saveToStorage();
  },

  setConfig: (config) => {
    set({ config });
    get().saveToStorage();
  },

  setChallenges: (challenges) => {
    set({ challenges: challenges || defaultChallenges });
    get().saveToStorage();
  },

  setAttempts: (attempts) => {
    set({ attempts: attempts || [] });
    get().saveToStorage();
  },

  setBadges: (badges) => {
    set({ badges: badges || defaultBadges });
    get().saveToStorage();
  },

  addAttempt: (attempt) => {
    const { attempts, challenges } = get();
    const newAttempts = [...(attempts || []), attempt];
    
    // Update challenge status
    const updatedChallenges = (challenges || defaultChallenges).map(challenge => {
      if (challenge.id === attempt.challengeId) {
        const challengeAttempts = newAttempts.filter(a => a.challengeId === challenge.id);
        const bestAttempt = challengeAttempts.reduce((best, current) => {
          // For time-based challenges (shuttle_run), lower is better
          if (challenge.kind === 'shuttle_run') {
            return current.resultNumber < best.resultNumber ? current : best;
          }
          // For other challenges, higher is better
          return current.resultNumber > best.resultNumber ? current : best;
        }, attempt);

        return {
          ...challenge,
          status: 'completed' as const,
          bestScore: bestAttempt.resultNumber,
        };
      }
      return challenge;
    });

    // Check for badge eligibility
    const challenge = (challenges || defaultChallenges).find(c => c.id === attempt.challengeId);
    if (challenge) {
      const updatedBadges = (get().badges || defaultBadges).map(badge => {
        if (badge.challengeId === attempt.challengeId && !badge.earnedAt) {
          // Badge earning logic based on performance
          let shouldEarn = false;
          
          switch (challenge.kind) {
            case 'vertical_jump':
              if (badge.tier === 'bronze' && attempt.resultNumber >= 30) shouldEarn = true;
              if (badge.tier === 'silver' && attempt.resultNumber >= 40) shouldEarn = true;
              if (badge.tier === 'gold' && attempt.resultNumber >= 50) shouldEarn = true;
              break;
            case 'situps':
              if (badge.tier === 'bronze' && attempt.resultNumber >= 30) shouldEarn = true;
              if (badge.tier === 'silver' && attempt.resultNumber >= 40) shouldEarn = true;
              if (badge.tier === 'gold' && attempt.resultNumber >= 50) shouldEarn = true;
              break;
            case 'shuttle_run':
              if (badge.tier === 'bronze' && attempt.resultNumber <= 13) shouldEarn = true;
              if (badge.tier === 'silver' && attempt.resultNumber <= 11) shouldEarn = true;
              if (badge.tier === 'gold' && attempt.resultNumber <= 9) shouldEarn = true;
              break;
            case 'endurance_run':
              if (badge.tier === 'bronze' && attempt.resultNumber >= 2) shouldEarn = true;
              if (badge.tier === 'silver' && attempt.resultNumber >= 2.5) shouldEarn = true;
              if (badge.tier === 'gold' && attempt.resultNumber >= 3.5) shouldEarn = true;
              break;
          }

          if (shouldEarn) {
            return { ...badge, earnedAt: new Date().toISOString() };
          }
        }
        return badge;
      });

      set({ badges: updatedBadges });
    }

    set({ attempts: newAttempts, challenges: updatedChallenges });
    get().saveToStorage();
  },

  updateChallenge: (challengeId, updates) => {
    const { challenges } = get();
    const updatedChallenges = (challenges || defaultChallenges).map(challenge =>
      challenge.id === challengeId ? { ...challenge, ...updates } : challenge
    );
    set({ challenges: updatedChallenges });
    get().saveToStorage();
  },

  earnBadge: (badgeId) => {
    const { badges } = get();
    const updatedBadges = (badges || defaultBadges).map(badge =>
      badge.id === badgeId ? { ...badge, earnedAt: new Date().toISOString() } : badge
    );
    set({ badges: updatedBadges });
    get().saveToStorage();
  },

  logout: async () => {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.USER,
        STORAGE_KEYS.AUTH,
        STORAGE_KEYS.ATTEMPTS,
      ]);
      
      set({
        user: null,
        isAuthenticated: false,
        attempts: [],
        challenges: defaultChallenges,
        badges: defaultBadges,
      });
    } catch (error) {
      console.error('Error during logout:', error);
    }
  },

  loadFromStorage: async () => {
    try {
      console.log('Loading data from storage...');
      const [
        userStr,
        authStr,
        configStr,
        challengesStr,
        attemptsStr,
        badgesStr,
      ] = await AsyncStorage.multiGet([
        STORAGE_KEYS.USER,
        STORAGE_KEYS.AUTH,
        STORAGE_KEYS.CONFIG,
        STORAGE_KEYS.CHALLENGES,
        STORAGE_KEYS.ATTEMPTS,
        STORAGE_KEYS.BADGES,
      ]);

      const user = userStr[1] ? JSON.parse(userStr[1]) : null;
      const isAuthenticated = authStr[1] ? JSON.parse(authStr[1]) : false;
      const config = configStr[1] ? JSON.parse(configStr[1]) : defaultConfig;
      const challenges = challengesStr[1] ? JSON.parse(challengesStr[1]) : defaultChallenges;
      const attempts = attemptsStr[1] ? JSON.parse(attemptsStr[1]) : [];
      const badges = badgesStr[1] ? JSON.parse(badgesStr[1]) : defaultBadges;

      set({
        user,
        isAuthenticated,
        config,
        challenges: challenges || defaultChallenges,
        attempts: attempts || [],
        badges: badges || defaultBadges,
        isInitialized: true,
      });

      console.log('Data loaded from storage successfully');
    } catch (error) {
      console.error('Error loading from storage:', error);
      // Initialize with defaults if loading fails
      set({
        user: null,
        isAuthenticated: false,
        config: defaultConfig,
        challenges: defaultChallenges,
        attempts: [],
        badges: defaultBadges,
        isInitialized: true,
      });
    }
  },

  saveToStorage: async () => {
    try {
      const { user, isAuthenticated, config, challenges, attempts, badges } = get();
      
      await AsyncStorage.multiSet([
        [STORAGE_KEYS.USER, JSON.stringify(user)],
        [STORAGE_KEYS.AUTH, JSON.stringify(isAuthenticated)],
        [STORAGE_KEYS.CONFIG, JSON.stringify(config)],
        [STORAGE_KEYS.CHALLENGES, JSON.stringify(challenges || defaultChallenges)],
        [STORAGE_KEYS.ATTEMPTS, JSON.stringify(attempts || [])],
        [STORAGE_KEYS.BADGES, JSON.stringify(badges || defaultBadges)],
      ]);

      console.log('Data saved to storage successfully');
    } catch (error) {
      console.error('Error saving to storage:', error);
    }
  },
}));
