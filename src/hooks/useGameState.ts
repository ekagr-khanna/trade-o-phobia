import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { findScenarioById } from '../data/scenarios';
import {
  advanceMarketRound,
  computeMarketCondition,
  initializeMarket,
  replayMarketToRound,
} from '../engine/marketEngine';
import { computePortfolioMetrics, executeVirtualAction } from '../engine/portfolioEngine';
import { calculateProgression } from '../engine/progressionEngine';
import {
  loadOrCreateSimulation,
  recordTransactionRemote,
  resetSimulationRemote,
  saveLearningProgressRemote,
  saveScenarioProgressRemote,
  saveSimulationState,
  setWatchlistItemRemote,
  type UserProfileDoc,
} from '../lib/firestoreSync';
import type {
  GameSettings,
  GameState,
  ScenarioSession,
  TransactionAction,
} from '../types/market';
import { playUiTone } from '../utils/format';
import {
  createFreshGameState,
  deleteLocalGameState,
  loadLocalGameState,
  saveLocalGameState,
} from '../utils/storage';

interface UseGameStateOptions {
  userId: string | null;
  isVerified: boolean;
  hasPaidPlan: boolean;
  authReady: boolean;
  profile: UserProfileDoc | null;
  onSyncPreferences?: (prefs: Partial<GameSettings>) => Promise<void>;
}

export function useGameState(options: UseGameStateOptions) {
  const { userId, isVerified, hasPaidPlan, authReady, profile, onSyncPreferences } = options;

  const [state, setState] = useState<GameState>(() => {
    const loaded = loadLocalGameState();
    return loaded ?? createFreshGameState({ onboardingComplete: true });
  });
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudSynced, setCloudSynced] = useState(false);
  const [toast, setToast] = useState<{
    id: number;
    message: string;
    tone: 'neutral' | 'gain' | 'loss';
  } | null>(null);
  const loadedUidRef = useRef<string | null>(null);

  const showToast = useCallback(
    (message: string, tone: 'neutral' | 'gain' | 'loss' = 'neutral') => {
      const id = Date.now();
      setToast({ id, message, tone });
      window.setTimeout(() => {
        setToast((prev) => (prev && prev.id === id ? null : prev));
      }, 3200);
    },
    []
  );

  // Persist locally only for active paid subscribers
  useEffect(() => {
    if (!hasPaidPlan) return;
    saveLocalGameState(state);
  }, [state, hasPaidPlan]);

  // Apply comfort preferences on document root
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark');
    root.classList.toggle('reduced-motion', state.settings.reducedMotion);
    root.classList.toggle('font-large', state.settings.fontSize === 'large');
    root.classList.toggle('density-compact', state.settings.density === 'compact');
  }, [state.settings.reducedMotion, state.settings.fontSize, state.settings.density]);

  // Load Firestore data once per paid signed-in user after profile doc is ensured
  useEffect(() => {
    if (!authReady) return;
    if (!userId || !isVerified || !hasPaidPlan) {
      loadedUidRef.current = null;
      setCloudSynced(false);
      return;
    }
    if (!profile || profile.uid !== userId) return;
    if (loadedUidRef.current === userId) return;

    let cancelled = false;
    setCloudLoading(true);
    loadOrCreateSimulation(userId)
      .then((bundle) => {
        if (cancelled) return;
        const replayed = replayMarketToRound(bundle.seed, bundle.round);
        loadedUidRef.current = userId;
        setState((prev) => ({
          ...prev,
          onboardingComplete: true,
          seed: bundle.seed,
          round: replayed.round,
          virtualCredits: bundle.virtualCredits,
          startingCredits: bundle.startingCredits,
          companies: replayed.companies,
          holdings: bundle.holdings,
          transactions: bundle.transactions,
          events: replayed.events,
          watchlist: bundle.isNew ? prev.watchlist : bundle.watchlist,
          reviewedEventIds: bundle.reviewedEventIds,
          completedLessons: bundle.completedLessons,
          quizScores: bundle.quizScores,
          completedScenarios: bundle.completedScenarios,
          totalActionsCount: bundle.totalActionsCount,
          settings: {
            ...prev.settings,
            soundEnabled: profile?.preferences.soundEnabled ?? prev.settings.soundEnabled,
            reducedMotion: profile?.preferences.reducedMotion ?? prev.settings.reducedMotion,
            fontSize: profile?.preferences.fontSize ?? prev.settings.fontSize,
            density: profile?.preferences.density ?? prev.settings.density,
            theme: 'light',
          },
        }));
        setCloudSynced(true);
      })
      .catch((err) => {
        console.error('Failed to sync simulation from Firestore:', err);
      })
      .finally(() => {
        if (!cancelled) setCloudLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, userId, isVerified, hasPaidPlan, profile]);

  const metrics = useMemo(
    () =>
      computePortfolioMetrics(
        state.virtualCredits,
        state.startingCredits,
        state.holdings,
        state.companies
      ),
    [state.virtualCredits, state.startingCredits, state.holdings, state.companies]
  );

  const marketCondition = useMemo(() => computeMarketCondition(state.companies), [state.companies]);
  const progression = useMemo(() => calculateProgression(state, metrics), [state, metrics]);

  const persistSimulation = useCallback(
    (nextState: GameState) => {
      if (!userId || !isVerified) return;
      const nextMetrics = computePortfolioMetrics(
        nextState.virtualCredits,
        nextState.startingCredits,
        nextState.holdings,
        nextState.companies
      );
      const nextProg = calculateProgression(nextState, nextMetrics);
      void saveSimulationState(userId, nextState, nextProg.currentLevel.title).catch((err) => {
        console.error('Simulation save failed:', err);
      });
    },
    [userId, isVerified]
  );

  const completeOnboarding = useCallback(() => {
    setState((prev) => ({ ...prev, onboardingComplete: true }));
    playUiTone('complete', state.settings.soundEnabled);
    showToast('Welcome to TRADE-O-PHOBIA. 50,000 SIM CREDITS ready for learning.', 'neutral');
  }, [state.settings.soundEnabled, showToast]);

  const performVirtualAction = useCallback(
    (companyId: string, action: TransactionAction, units: number): { ok: boolean; error?: string } => {
      let result: { ok: boolean; error?: string } = { ok: false, error: 'Company not found.' };
      let txToPersist: GameState['transactions'][number] | null = null;
      let nextSnapshot: GameState | null = null;

      setState((prev) => {
        const company = prev.companies.find((c) => c.id === companyId);
        if (!company) return prev;
        const exec = executeVirtualAction({
          action,
          rawUnits: units,
          company,
          virtualCredits: prev.virtualCredits,
          holdings: prev.holdings,
          round: prev.round,
          existingTxCount: prev.transactions.length,
        });
        if (!exec.ok || !exec.transaction) {
          result = { ok: false, error: exec.error };
          return prev;
        }
        result = { ok: true };
        txToPersist = exec.transaction;
        playUiTone('action', prev.settings.soundEnabled);
        nextSnapshot = {
          ...prev,
          virtualCredits: exec.virtualCredits,
          holdings: exec.holdings,
          transactions: [exec.transaction, ...prev.transactions],
          totalActionsCount: prev.totalActionsCount + 1,
        };
        return nextSnapshot;
      });

      if (result.ok) {
        if (userId && isVerified && txToPersist && nextSnapshot) {
          void recordTransactionRemote(userId, txToPersist).catch((err) =>
            console.error('Transaction save failed:', err)
          );
          persistSimulation(nextSnapshot);
        }
        showToast(
          action === 'ADD'
            ? `Added ${units} virtual unit${units === 1 ? '' : 's'} to your simulated portfolio.`
            : `Reduced ${units} virtual unit${units === 1 ? '' : 's'} from your simulated portfolio.`,
          action === 'ADD' ? 'gain' : 'neutral'
        );
      }
      return result;
    },
    [userId, isVerified, persistSimulation, showToast]
  );

  const advanceRound = useCallback(() => {
    let nextSnapshot: GameState | null = null;
    setState((prev) => {
      const nextRound = prev.round + 1;
      const stepped = advanceMarketRound({
        seed: prev.seed,
        round: nextRound,
        companies: prev.companies,
      });
      playUiTone('advance', prev.settings.soundEnabled);
      nextSnapshot = {
        ...prev,
        round: nextRound,
        companies: stepped.companies,
        events: [...stepped.events, ...prev.events].slice(0, 60),
      };
      return nextSnapshot;
    });
    if (nextSnapshot) persistSimulation(nextSnapshot);
    showToast('Simulation advanced by 1 round. Review new fictional events.', 'neutral');
  }, [persistSimulation, showToast]);

  const toggleWatchlist = useCallback(
    (companyId: string) => {
      let added = false;
      setState((prev) => {
        const exists = prev.watchlist.includes(companyId);
        added = !exists;
        const nextList = exists
          ? prev.watchlist.filter((id) => id !== companyId)
          : [...prev.watchlist, companyId];
        return { ...prev, watchlist: nextList };
      });
      if (userId && isVerified) {
        void setWatchlistItemRemote(userId, companyId, added).catch((err) =>
          console.error('Watchlist sync failed:', err)
        );
      }
    },
    [userId, isVerified]
  );

  const markEventReviewed = useCallback(
    (eventId: string) => {
      let nextSnapshot: GameState | null = null;
      setState((prev) => {
        if (prev.reviewedEventIds.includes(eventId)) return prev;
        nextSnapshot = {
          ...prev,
          reviewedEventIds: [...prev.reviewedEventIds, eventId].slice(0, 100),
        };
        return nextSnapshot;
      });
      if (nextSnapshot) persistSimulation(nextSnapshot);
    },
    [persistSimulation]
  );

  const markLessonComplete = useCallback(
    (lessonId: string) => {
      setState((prev) => {
        if (prev.completedLessons.includes(lessonId)) return prev;
        playUiTone('complete', prev.settings.soundEnabled);
        return { ...prev, completedLessons: [...prev.completedLessons, lessonId] };
      });
      if (userId && isVerified) {
        void saveLearningProgressRemote(userId, lessonId, true).catch((err) =>
          console.error('Lesson progress save failed:', err)
        );
      }
      showToast('Lesson marked complete.', 'gain');
    },
    [userId, isVerified, showToast]
  );

  const recordQuizScore = useCallback(
    (lessonId: string, correct: number, total: number) => {
      setState((prev) => ({
        ...prev,
        quizScores: { ...prev.quizScores, [lessonId]: { correct, total } },
        completedLessons: prev.completedLessons.includes(lessonId)
          ? prev.completedLessons
          : [...prev.completedLessons, lessonId],
      }));
      if (userId && isVerified) {
        void saveLearningProgressRemote(userId, lessonId, true, { correct, total }).catch((err) =>
          console.error('Quiz progress save failed:', err)
        );
      }
    },
    [userId, isVerified]
  );

  const startScenario = useCallback(
    (scenarioId: string) => {
      const def = findScenarioById(scenarioId);
      if (!def) return;
      const seeded = initializeMarket(def.seed);
      const firstScript = def.scriptedEvents.find((s) => s.round === 1);
      let companies = seeded.companies;
      let events = seeded.events.slice(0, 2);

      if (firstScript) {
        const applied = advanceMarketRound({
          seed: def.seed,
          round: 1,
          companies,
          forcedEventTemplateId: firstScript.eventTemplateId,
          industryBias: def.industryBias,
        });
        companies = applied.companies;
        events = [...applied.events, ...events];
      }

      const session: ScenarioSession = {
        scenarioId: def.id,
        round: 1,
        totalRounds: def.totalRounds,
        completed: false,
        credits: def.startingCredits,
        startingCredits: def.startingCredits,
        companies,
        holdings: {},
        transactions: [],
        events,
        reflectionNotes: {},
        startedAt: new Date().toISOString(),
      };

      setState((prev) => ({ ...prev, activeScenario: session }));
      playUiTone('advance', state.settings.soundEnabled);
    },
    [state.settings.soundEnabled]
  );

  const scenarioAction = useCallback(
    (companyId: string, action: TransactionAction, units: number): { ok: boolean; error?: string } => {
      let result: { ok: boolean; error?: string } = { ok: false, error: 'Scenario not active.' };
      setState((prev) => {
        const session = prev.activeScenario;
        if (!session || session.completed) return prev;
        const company = session.companies.find((c) => c.id === companyId);
        if (!company) return prev;

        const exec = executeVirtualAction({
          action,
          rawUnits: units,
          company,
          virtualCredits: session.credits,
          holdings: session.holdings,
          round: session.round,
          existingTxCount: session.transactions.length,
        });
        if (!exec.ok || !exec.transaction) {
          result = { ok: false, error: exec.error };
          return prev;
        }
        result = { ok: true };
        playUiTone('action', prev.settings.soundEnabled);
        return {
          ...prev,
          totalActionsCount: prev.totalActionsCount + 1,
          activeScenario: {
            ...session,
            credits: exec.virtualCredits,
            holdings: exec.holdings,
            transactions: [exec.transaction, ...session.transactions],
          },
        };
      });
      return result;
    },
    []
  );

  const advanceScenarioRound = useCallback(() => {
    let completedRecord: GameState['completedScenarios'][string] | null = null;
    setState((prev) => {
      const session = prev.activeScenario;
      if (!session || session.completed) return prev;
      const def = findScenarioById(session.scenarioId);
      if (!def) return prev;

      const nextRound = session.round + 1;
      const script = def.scriptedEvents.find((s) => s.round === nextRound);
      const stepped = advanceMarketRound({
        seed: def.seed,
        round: nextRound,
        companies: session.companies,
        forcedEventTemplateId: script?.eventTemplateId,
        industryBias: def.industryBias,
      });

      const finished = nextRound >= session.totalRounds;
      const nextSession: ScenarioSession = {
        ...session,
        round: nextRound,
        companies: stepped.companies,
        events: [...stepped.events, ...session.events],
        completed: finished,
        completedAt: finished ? new Date().toISOString() : undefined,
      };

      playUiTone(finished ? 'complete' : 'advance', prev.settings.soundEnabled);

      if (finished) {
        const scenarioMetrics = computePortfolioMetrics(
          nextSession.credits,
          nextSession.startingCredits,
          nextSession.holdings,
          nextSession.companies
        );
        const answered = Object.values(nextSession.reflectionNotes).filter(
          (v) => v.trim().length > 0
        ).length;
        const diversityBonus = Math.min(35, scenarioMetrics.industriesOwned * 12);
        const eventBonus = Math.min(25, nextSession.events.length * 4);
        const reflectionBonus = Math.min(30, answered * 10);
        const learningScore = Math.min(
          100,
          Math.max(30, 15 + diversityBonus + eventBonus + reflectionBonus)
        );

        completedRecord = {
          scenarioId: def.id,
          completedAt: new Date().toISOString(),
          roundsPlayed: nextRound,
          eventsReviewed: nextSession.events.length,
          uniqueIndustriesHeld: scenarioMetrics.industriesOwned,
          maxIndustryConcentrationPct: scenarioMetrics.maxIndustryConcentrationPct,
          simulatedReturnPct: scenarioMetrics.overallChangeFromStartPct,
          reflectionAnsweredCount: answered,
          learningScore,
        };

        return {
          ...prev,
          activeScenario: nextSession,
          completedScenarios: {
            ...prev.completedScenarios,
            [def.id]: completedRecord,
          },
        };
      }

      return { ...prev, activeScenario: nextSession };
    });

    if (userId && isVerified && completedRecord) {
      void saveScenarioProgressRemote(userId, completedRecord).catch((err) =>
        console.error('Scenario progress save failed:', err)
      );
    }
  }, [userId, isVerified]);

  const saveScenarioReflection = useCallback(
    (promptKey: string, note: string) => {
      let updatedRecord: GameState['completedScenarios'][string] | null = null;
      setState((prev) => {
        const session = prev.activeScenario;
        if (!session) return prev;
        const updatedNotes = { ...session.reflectionNotes, [promptKey]: note };
        const answered = Object.values(updatedNotes).filter((v) => v.trim().length > 0).length;
        const existingCompletion = prev.completedScenarios[session.scenarioId];

        if (existingCompletion) {
          updatedRecord = {
            ...existingCompletion,
            reflectionAnsweredCount: answered,
          };
        }

        return {
          ...prev,
          activeScenario: {
            ...session,
            reflectionNotes: updatedNotes,
          },
          completedScenarios:
            existingCompletion && updatedRecord
              ? { ...prev.completedScenarios, [session.scenarioId]: updatedRecord }
              : prev.completedScenarios,
        };
      });

      if (userId && isVerified && updatedRecord) {
        void saveScenarioProgressRemote(userId, updatedRecord).catch((err) =>
          console.error('Scenario reflection save failed:', err)
        );
      }
    },
    [userId, isVerified]
  );

  const exitScenario = useCallback(() => {
    setState((prev) => ({ ...prev, activeScenario: null }));
  }, []);

  const updateSettings = useCallback(
    (partial: Partial<GameSettings>) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...partial,
          theme: 'light',
        },
      }));
      if (userId && onSyncPreferences) {
        void onSyncPreferences(partial).catch((err) =>
          console.error('Preferences sync failed:', err)
        );
      }
    },
    [userId, onSyncPreferences]
  );

  const resetSimulation = useCallback(() => {
    const nextSeed = state.seed + 137;
    setState((prev) => {
      const fresh = createFreshGameState({
        onboardingComplete: true,
        seed: nextSeed,
        settings: prev.settings,
      });
      return {
        ...fresh,
        completedLessons: prev.completedLessons,
        quizScores: prev.quizScores,
        completedScenarios: prev.completedScenarios,
      };
    });
    if (userId && isVerified) {
      void resetSimulationRemote(userId, nextSeed, progression.currentLevel.title).catch((err) =>
        console.error('Remote reset failed:', err)
      );
    }
    showToast('Simulation reset to Round 1 with 50,000 SIM CREDITS.', 'neutral');
  }, [state.seed, userId, isVerified, progression.currentLevel.title, showToast]);

  const deleteAllLocalData = useCallback(() => {
    deleteLocalGameState();
    const fresh = createFreshGameState({ onboardingComplete: true });
    setState(fresh);
    showToast('Local cache cleared.', 'neutral');
  }, [showToast]);

  return {
    state,
    metrics,
    marketCondition,
    progression,
    cloudLoading,
    cloudSynced,
    toast,
    completeOnboarding,
    performVirtualAction,
    advanceRound,
    toggleWatchlist,
    markEventReviewed,
    markLessonComplete,
    recordQuizScore,
    startScenario,
    scenarioAction,
    advanceScenarioRound,
    saveScenarioReflection,
    exitScenario,
    updateSettings,
    resetSimulation,
    deleteAllLocalData,
  };
}
