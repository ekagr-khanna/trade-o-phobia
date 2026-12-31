import {
  DEFAULT_SIMULATION_SEED,
  DEFAULT_STARTING_CREDITS,
  initializeMarket,
} from '../engine/marketEngine';
import type { GameSettings, GameState } from '../types/market';

export const STORAGE_KEY = 'trade_o_phobia_local_state_v1';
export const STATE_VERSION = 1;

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: false,
  reducedMotion: false,
  fontSize: 'standard',
  density: 'comfortable',
  theme: 'light',
};

export function createFreshGameState(options?: {
  onboardingComplete?: boolean;
  seed?: number;
  settings?: GameSettings;
}): GameState {
  const seed = options?.seed ?? DEFAULT_SIMULATION_SEED;
  const initialized = initializeMarket(seed);
  return {
    version: STATE_VERSION,
    onboardingComplete: options?.onboardingComplete ?? false,
    seed,
    round: initialized.round,
    virtualCredits: DEFAULT_STARTING_CREDITS,
    startingCredits: DEFAULT_STARTING_CREDITS,
    companies: initialized.companies,
    holdings: {},
    transactions: [],
    events: initialized.events,
    watchlist: ['co-kestrel-photon', 'co-linden-bio', 'co-helion-drift'],
    reviewedEventIds: [],
    completedLessons: [],
    quizScores: {},
    completedScenarios: {},
    activeScenario: null,
    totalActionsCount: 0,
    settings: options?.settings ? { ...options.settings } : { ...DEFAULT_SETTINGS },
  };
}

export function loadLocalGameState(): GameState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (
      !parsed ||
      parsed.version !== STATE_VERSION ||
      !Array.isArray(parsed.companies) ||
      parsed.companies.length === 0 ||
      typeof parsed.virtualCredits !== 'number'
    ) {
      return null;
    }
    return {
      ...createFreshGameState({ onboardingComplete: Boolean(parsed.onboardingComplete) }),
      ...parsed,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return null;
  }
}

export function saveLocalGameState(state: GameState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Gracefully skip if storage quota exceeded or disabled
  }
}

export function deleteLocalGameState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}
