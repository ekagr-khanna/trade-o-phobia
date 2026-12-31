import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  DEFAULT_SIMULATION_SEED,
  DEFAULT_STARTING_CREDITS,
  initializeMarket,
  replayMarketToRound,
} from '../engine/marketEngine';
import { computePortfolioMetrics } from '../engine/portfolioEngine';
import type {
  DensityPreference,
  FontSizePreference,
  GameState,
  PortfolioHolding,
  ScenarioCompletionRecord,
  VirtualTransaction,
} from '../types/market';
import { getPrimaryProvider } from './auth';
import { db, handleFirestoreError, OperationType } from './firebase';

export interface UserPreferences {
  soundEnabled: boolean;
  reducedMotion: boolean;
  fontSize: FontSizePreference;
  density: DensityPreference;
}

export type SubscriptionPlan = 'free' | 'paid';

export interface UserProfileDoc {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  provider: 'google.com' | 'password';
  plan: SubscriptionPlan;
  preferences: UserPreferences;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  soundEnabled: false,
  reducedMotion: false,
  fontSize: 'standard',
  density: 'comfortable',
};

function sanitizeDisplayName(raw: string | null | undefined, email: string | null | undefined): string {
  const fromRaw = (raw ?? '').trim();
  if (fromRaw.length >= 1) return fromRaw.slice(0, 80);
  const fromEmail = (email ?? 'Player').split('@')[0]?.trim() || 'Player';
  return fromEmail.slice(0, 80);
}

function sanitizePreferences(prefs?: Partial<UserPreferences>): UserPreferences {
  return {
    soundEnabled: Boolean(prefs?.soundEnabled ?? DEFAULT_USER_PREFERENCES.soundEnabled),
    reducedMotion: Boolean(prefs?.reducedMotion ?? DEFAULT_USER_PREFERENCES.reducedMotion),
    fontSize: prefs?.fontSize === 'large' ? 'large' : 'standard',
    density: prefs?.density === 'compact' ? 'compact' : 'comfortable',
  };
}

export function normalizePlan(raw: unknown): SubscriptionPlan {
  return raw === 'paid' ? 'paid' : 'free';
}

const inFlightProfileEnsures = new Map<string, Promise<UserProfileDoc>>();
const inFlightSimulationLoads = new Map<string, Promise<RemoteSimulationBundle>>();

export function ensureUserProfile(
  user: User,
  overrideDisplayName?: string
): Promise<UserProfileDoc> {
  const existingPromise = inFlightProfileEnsures.get(user.uid);
  if (existingPromise) return existingPromise;

  const task = (async (): Promise<UserProfileDoc> => {
    const path = `users/${user.uid}`;
    const ref = doc(db, 'users', user.uid);

    let exists = false;
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        exists = true;
        const data = snap.data() as Partial<UserProfileDoc>;
        return {
          uid: data.uid ?? user.uid,
          displayName: sanitizeDisplayName(data.displayName, data.email ?? user.email),
          email: data.email ?? user.email ?? '',
          photoURL: data.photoURL,
          provider: data.provider === 'password' ? 'password' : 'google.com',
          plan: normalizePlan(data.plan),
          preferences: sanitizePreferences(data.preferences),
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }

    if (exists) {
      throw new Error('Unexpected state while loading user profile.');
    }

    const email = (user.email ?? '').trim().slice(0, 160);
    const displayName = sanitizeDisplayName(overrideDisplayName ?? user.displayName, email);
    const provider = getPrimaryProvider(user);
    const profilePayload: Record<string, unknown> = {
      uid: user.uid,
      displayName,
      email,
      provider,
      plan: 'free',
      preferences: { ...DEFAULT_USER_PREFERENCES },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (user.photoURL && user.photoURL.length <= 500) {
      profilePayload.photoURL = user.photoURL;
    }

    try {
      await setDoc(ref, profilePayload);
      return {
        uid: user.uid,
        displayName,
        email,
        photoURL: user.photoURL && user.photoURL.length <= 500 ? user.photoURL : undefined,
        provider,
        plan: 'free',
        preferences: { ...DEFAULT_USER_PREFERENCES },
      };
    } catch (error) {
      // Multi-tab guard: if another session created the profile simultaneously,
      // setDoc falls into `allow update` (which rejects createdAt overwrite). Re-read once.
      try {
        const retrySnap = await getDoc(ref);
        if (retrySnap.exists()) {
          const data = retrySnap.data() as Partial<UserProfileDoc>;
          return {
            uid: data.uid ?? user.uid,
            displayName: sanitizeDisplayName(data.displayName, data.email ?? user.email),
            email: data.email ?? user.email ?? '',
            photoURL: data.photoURL,
            provider: data.provider === 'password' ? 'password' : 'google.com',
            plan: normalizePlan(data.plan),
            preferences: sanitizePreferences(data.preferences),
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          };
        }
      } catch {
        // Fall through to report original create error with full context
      }
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  })();

  inFlightProfileEnsures.set(user.uid, task);
  task.finally(() => {
    if (inFlightProfileEnsures.get(user.uid) === task) {
      inFlightProfileEnsures.delete(user.uid);
    }
  });
  return task;
}

export async function fetchUserProfileFresh(userId: string): Promise<UserProfileDoc | null> {
  const path = `users/${userId}`;
  const ref = doc(db, 'users', userId);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<UserProfileDoc>;
    return {
      uid: data.uid ?? userId,
      displayName: sanitizeDisplayName(data.displayName, data.email),
      email: data.email ?? '',
      photoURL: data.photoURL,
      provider: data.provider === 'password' ? 'password' : 'google.com',
      plan: normalizePlan(data.plan),
      preferences: sanitizePreferences(data.preferences),
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeUserProfile(
  userId: string,
  onProfile: (profile: UserProfileDoc) => void
): () => void {
  const ref = doc(db, 'users', userId);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as Partial<UserProfileDoc>;
      onProfile({
        uid: data.uid ?? userId,
        displayName: sanitizeDisplayName(data.displayName, data.email),
        email: data.email ?? '',
        photoURL: data.photoURL,
        provider: data.provider === 'password' ? 'password' : 'google.com',
        plan: normalizePlan(data.plan),
        preferences: sanitizePreferences(data.preferences),
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      });
    },
    (error) => {
      console.error('Subscription profile listener error:', error);
    }
  );
}

export async function updateUserProfileFields(
  userId: string,
  updates: { displayName?: string; preferences?: Partial<UserPreferences> },
  currentProfile: UserProfileDoc
): Promise<UserProfileDoc> {
  const path = `users/${userId}`;
  const ref = doc(db, 'users', userId);
  const nextDisplayName =
    updates.displayName !== undefined
      ? sanitizeDisplayName(updates.displayName, currentProfile.email)
      : currentProfile.displayName;
  const nextPreferences = updates.preferences
    ? sanitizePreferences({ ...currentProfile.preferences, ...updates.preferences })
    : sanitizePreferences(currentProfile.preferences);

  try {
    await updateDoc(ref, {
      displayName: nextDisplayName,
      preferences: nextPreferences,
      updatedAt: serverTimestamp(),
    });
    return {
      ...currentProfile,
      displayName: nextDisplayName,
      preferences: nextPreferences,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export interface RemoteSimulationBundle {
  seed: number;
  round: number;
  virtualCredits: number;
  startingCredits: number;
  holdings: Record<string, PortfolioHolding>;
  reviewedEventIds: string[];
  totalActionsCount: number;
  learningLevel: string;
  transactions: VirtualTransaction[];
  watchlist: string[];
  completedLessons: string[];
  quizScores: Record<string, { correct: number; total: number }>;
  completedScenarios: Record<string, ScenarioCompletionRecord>;
  isNew: boolean;
}

function buildCompactCompanyValues(state: GameState): Record<string, number> {
  const map: Record<string, number> = {};
  for (const company of state.companies.slice(0, 25)) {
    map[company.id] = Number(company.currentValue.toFixed(2));
  }
  return map;
}

function sanitizeHoldingsMap(holdings: Record<string, PortfolioHolding>): Record<string, PortfolioHolding> {
  const out: Record<string, PortfolioHolding> = {};
  for (const [id, h] of Object.entries(holdings).slice(0, 20)) {
    if (h && h.units > 0) {
      out[id] = {
        companyId: id,
        units: Math.round(h.units),
        averageUnitValue: Number(h.averageUnitValue.toFixed(2)),
        totalAllocated: Number(h.totalAllocated.toFixed(2)),
      };
    }
  }
  return out;
}

export function loadOrCreateSimulation(userId: string): Promise<RemoteSimulationBundle> {
  const existingPromise = inFlightSimulationLoads.get(userId);
  if (existingPromise) return existingPromise;

  const task = (async (): Promise<RemoteSimulationBundle> => {
  const simPath = `users/${userId}/simulation/current`;
  const simRef = doc(db, 'users', userId, 'simulation', 'current');

  try {
    const simSnap = await getDoc(simRef);
    let isNew = false;
    let seed = DEFAULT_SIMULATION_SEED;
    let round = 1;
    let virtualCredits = DEFAULT_STARTING_CREDITS;
    let startingCredits = DEFAULT_STARTING_CREDITS;
    let holdings: Record<string, PortfolioHolding> = {};
    let reviewedEventIds: string[] = [];
    let totalActionsCount = 0;
    let learningLevel = 'Observer';

    if (!simSnap.exists()) {
      isNew = true;
      const initialized = initializeMarket(seed);
      const companyValues: Record<string, number> = {};
      for (const c of initialized.companies.slice(0, 25)) {
        companyValues[c.id] = Number(c.currentValue.toFixed(2));
      }

      try {
        await setDoc(simRef, {
          userId,
          simulationSeed: seed,
          currentRound: 1,
          virtualBalance: DEFAULT_STARTING_CREDITS,
          startingCredits: DEFAULT_STARTING_CREDITS,
          simulatedPortfolioValue: DEFAULT_STARTING_CREDITS,
          portfolio: {},
          companyValues,
          reviewedEventIds: [],
          totalActionsCount: 0,
          learningLevel: 'Observer',
          schemaVersion: 2,
          simulationCreatedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (createError) {
        const retrySnap = await getDoc(simRef).catch(() => null);
        if (retrySnap && retrySnap.exists()) {
          isNew = false;
          const data = retrySnap.data();
          seed = Number(data.simulationSeed ?? DEFAULT_SIMULATION_SEED);
          round = Math.max(1, Math.min(10000, Number(data.currentRound ?? 1)));
          virtualCredits = Math.max(0, Number(data.virtualBalance ?? DEFAULT_STARTING_CREDITS));
          startingCredits = 50000;
          holdings = (data.portfolio ?? {}) as Record<string, PortfolioHolding>;
          reviewedEventIds = Array.isArray(data.reviewedEventIds)
            ? (data.reviewedEventIds as string[]).slice(0, 100)
            : [];
          totalActionsCount = Math.max(0, Number(data.totalActionsCount ?? 0));
          learningLevel = String(data.learningLevel ?? 'Observer').slice(0, 40);
        } else {
          handleFirestoreError(createError, OperationType.CREATE, simPath);
        }
      }
    } else {
      const data = simSnap.data();
      seed = Number(data.simulationSeed ?? DEFAULT_SIMULATION_SEED);
      round = Math.max(1, Math.min(10000, Number(data.currentRound ?? 1)));
      virtualCredits = Math.max(0, Number(data.virtualBalance ?? DEFAULT_STARTING_CREDITS));
      startingCredits = 50000;
      holdings = (data.portfolio ?? {}) as Record<string, PortfolioHolding>;
      reviewedEventIds = Array.isArray(data.reviewedEventIds)
        ? (data.reviewedEventIds as string[]).slice(0, 100)
        : [];
      totalActionsCount = Math.max(0, Number(data.totalActionsCount ?? 0));
      learningLevel = String(data.learningLevel ?? 'Observer').slice(0, 40);
    }

    // Parallel bounded reads for user subcollections
    const [txSnap, watchSnap, lessonSnap, scenarioSnap] = await Promise.all([
      getDocs(
        query(
          collection(db, 'users', userId, 'transactions'),
          where('userId', '==', userId),
          limit(50)
        )
      ),
      getDocs(
        query(
          collection(db, 'users', userId, 'watchlist'),
          where('userId', '==', userId),
          limit(25)
        )
      ),
      getDocs(
        query(
          collection(db, 'users', userId, 'learningProgress'),
          where('userId', '==', userId),
          limit(30)
        )
      ),
      getDocs(
        query(
          collection(db, 'users', userId, 'scenarioProgress'),
          where('userId', '==', userId),
          limit(20)
        )
      ),
    ]);

    const transactions: VirtualTransaction[] = txSnap.docs.map((d) => {
      const t = d.data();
      const createdAtVal =
        t.createdAt && typeof t.createdAt.toDate === 'function'
          ? t.createdAt.toDate().toISOString()
          : new Date().toISOString();
      return {
        id: d.id,
        round: Number(t.round ?? 1),
        timestamp: createdAtVal,
        companyId: String(t.fictionalCompanyId ?? ''),
        companyName: String(t.companyName ?? ''),
        simCode: String(t.simCode ?? 'SYN-000'),
        action: (t.actionType === 'REDUCE' ? 'REDUCE' : 'ADD') as VirtualTransaction['action'],
        units: Number(t.virtualUnits ?? 0),
        unitValue: Number(t.simulatedUnitValue ?? 0),
        totalCredits: Number(t.simulatedTotal ?? 0),
        balanceAfter: Number(t.balanceAfter ?? 0),
      };
    }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const watchlist = watchSnap.docs.map((d) => String(d.data().fictionalCompanyId ?? d.id));

    const completedLessons: string[] = [];
    const quizScores: Record<string, { correct: number; total: number }> = {};
    lessonSnap.docs.forEach((d) => {
      const data = d.data();
      const moduleId = String(data.moduleId ?? d.id);
      if (data.completed) completedLessons.push(moduleId);
      if (typeof data.quizCorrect === 'number' && typeof data.quizTotal === 'number') {
        quizScores[moduleId] = { correct: data.quizCorrect, total: data.quizTotal };
      }
    });

    const completedScenarios: Record<string, ScenarioCompletionRecord> = {};
    scenarioSnap.docs.forEach((d) => {
      const data = d.data();
      if (data.completed && data.result && typeof data.result === 'object') {
        const res = data.result as Record<string, unknown>;
        const scenarioId = String(data.scenarioId ?? d.id);
        completedScenarios[scenarioId] = {
          scenarioId,
          completedAt: String(res.completedAt ?? new Date().toISOString()),
          roundsPlayed: Number(res.roundsPlayed ?? data.currentStage ?? 1),
          eventsReviewed: Number(res.eventsReviewed ?? 0),
          uniqueIndustriesHeld: Number(res.uniqueIndustriesHeld ?? 0),
          maxIndustryConcentrationPct: Number(res.maxIndustryConcentrationPct ?? 0),
          simulatedReturnPct: Number(res.simulatedReturnPct ?? 0),
          reflectionAnsweredCount: Number(res.reflectionAnsweredCount ?? 0),
          learningScore: Number(res.learningScore ?? 50),
        };
      }
    });

    return {
      seed,
      round,
      virtualCredits,
      startingCredits,
      holdings,
      reviewedEventIds,
      totalActionsCount,
      learningLevel,
      transactions,
      watchlist,
      completedLessons,
      quizScores,
      completedScenarios,
      isNew,
    };
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('{"error":')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.GET, simPath);
  }
  })();

  inFlightSimulationLoads.set(userId, task);
  task.finally(() => {
    if (inFlightSimulationLoads.get(userId) === task) {
      inFlightSimulationLoads.delete(userId);
    }
  });
  return task;
}

export async function saveSimulationState(
  userId: string,
  state: GameState,
  learningLevel: string
): Promise<void> {
  const path = `users/${userId}/simulation/current`;
  const ref = doc(db, 'users', userId, 'simulation', 'current');
  const metrics = computePortfolioMetrics(
    state.virtualCredits,
    state.startingCredits,
    state.holdings,
    state.companies
  );

  try {
    await updateDoc(ref, {
      currentRound: Math.max(1, Math.min(10000, state.round)),
      virtualBalance: Number(Math.max(0, Math.min(10000000, state.virtualCredits)).toFixed(2)),
      simulatedPortfolioValue: Number(Math.max(0, Math.min(20000000, metrics.totalValue)).toFixed(2)),
      portfolio: sanitizeHoldingsMap(state.holdings),
      companyValues: buildCompactCompanyValues(state),
      reviewedEventIds: state.reviewedEventIds.slice(0, 100),
      totalActionsCount: Math.max(0, Math.min(100000, state.totalActionsCount)),
      learningLevel: learningLevel.slice(0, 40),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function resetSimulationRemote(
  userId: string,
  nextSeed: number,
  learningLevel: string
): Promise<void> {
  const path = `users/${userId}/simulation/current`;
  const ref = doc(db, 'users', userId, 'simulation', 'current');
  const fresh = initializeMarket(nextSeed);
  const companyValues: Record<string, number> = {};
  for (const c of fresh.companies.slice(0, 25)) {
    companyValues[c.id] = Number(c.currentValue.toFixed(2));
  }

  try {
    await updateDoc(ref, {
      simulationSeed: Math.max(0, Math.min(999999999, Math.floor(nextSeed))),
      currentRound: 1,
      virtualBalance: 50000,
      simulatedPortfolioValue: 50000,
      portfolio: {},
      companyValues,
      reviewedEventIds: [],
      totalActionsCount: 0,
      learningLevel: learningLevel.slice(0, 40),
      simulationCreatedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordTransactionRemote(
  userId: string,
  tx: VirtualTransaction
): Promise<void> {
  const safeId = tx.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100);
  const path = `users/${userId}/transactions/${safeId}`;
  const ref = doc(db, 'users', userId, 'transactions', safeId);

  try {
    await setDoc(ref, {
      userId,
      fictionalCompanyId: tx.companyId.slice(0, 80),
      companyName: tx.companyName.slice(0, 100),
      simCode: tx.simCode.slice(0, 20),
      actionType: tx.action,
      virtualUnits: Math.max(1, Math.min(100000, Math.round(tx.units))),
      simulatedUnitValue: Number(Math.max(0.01, Math.min(100000, tx.unitValue)).toFixed(2)),
      simulatedTotal: Number(Math.max(0.01, Math.min(10000000, tx.totalCredits)).toFixed(2)),
      balanceAfter: Number(Math.max(0, Math.min(10000000, tx.balanceAfter)).toFixed(2)),
      round: Math.max(1, Math.min(10000, tx.round)),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function setWatchlistItemRemote(
  userId: string,
  companyId: string,
  watch: boolean
): Promise<void> {
  const safeId = companyId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  const path = `users/${userId}/watchlist/${safeId}`;
  const ref = doc(db, 'users', userId, 'watchlist', safeId);

  try {
    if (watch) {
      await setDoc(ref, {
        userId,
        fictionalCompanyId: safeId,
        addedAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(error, watch ? OperationType.CREATE : OperationType.DELETE, path);
  }
}

export async function saveLearningProgressRemote(
  userId: string,
  moduleId: string,
  completed: boolean,
  quizScore?: { correct: number; total: number }
): Promise<void> {
  const safeId = moduleId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  const path = `users/${userId}/learningProgress/${safeId}`;
  const ref = doc(db, 'users', userId, 'learningProgress', safeId);

  const payload: Record<string, unknown> = {
    userId,
    moduleId: safeId,
    completed,
    progress: completed ? 100 : 50,
    updatedAt: serverTimestamp(),
  };
  if (quizScore) {
    payload.quizCorrect = Math.max(0, Math.min(20, Math.round(quizScore.correct)));
    payload.quizTotal = Math.max(0, Math.min(20, Math.round(quizScore.total)));
  }

  try {
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveScenarioProgressRemote(
  userId: string,
  record: ScenarioCompletionRecord
): Promise<void> {
  const safeId = record.scenarioId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  const path = `users/${userId}/scenarioProgress/${safeId}`;
  const ref = doc(db, 'users', userId, 'scenarioProgress', safeId);

  try {
    await setDoc(ref, {
      userId,
      scenarioId: safeId,
      currentStage: Math.max(1, Math.min(50, Math.round(record.roundsPlayed))),
      completed: true,
      result: {
        completedAt: record.completedAt,
        roundsPlayed: record.roundsPlayed,
        eventsReviewed: record.eventsReviewed,
        uniqueIndustriesHeld: record.uniqueIndustriesHeld,
        maxIndustryConcentrationPct: record.maxIndustryConcentrationPct,
        simulatedReturnPct: record.simulatedReturnPct,
        reflectionAnsweredCount: record.reflectionAnsweredCount,
        learningScore: record.learningScore,
      },
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAllUserFirestoreData(userId: string): Promise<void> {
  const subcollections = [
    'transactions',
    'watchlist',
    'learningProgress',
    'scenarioProgress',
  ] as const;

  try {
    const batch = writeBatch(db);
    for (const sub of subcollections) {
      const snap = await getDocs(
        query(collection(db, 'users', userId, sub), where('userId', '==', userId), limit(100))
      );
      snap.docs.forEach((d) => batch.delete(d.ref));
    }
    batch.delete(doc(db, 'users', userId, 'simulation', 'current'));
    batch.delete(doc(db, 'users', userId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${userId}`);
  }
}

export { replayMarketToRound };
