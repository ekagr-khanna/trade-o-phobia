import { useCallback, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AuthScreen } from './components/auth/AuthScreen';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { useGameState } from './hooks/useGameState';
import { AppShell } from './layouts/AppShell';
import { AcademyPage } from './pages/AcademyPage';
import { CompanyDetailPage } from './pages/CompanyDetailPage';
import { ExplorePage } from './pages/ExplorePage';
import { HomePage } from './pages/HomePage';
import { LandingPage } from './pages/LandingPage';
import { PlansPage } from './pages/PlansPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ProgressPage } from './pages/ProgressPage';
import { ScenariosPage } from './pages/ScenariosPage';
import { SettingsPage } from './pages/SettingsPage';
import type { AppRoute, GameSettings } from './types/market';

function WorkspaceApp() {
  const { user, profile, authReady, isVerified, isPaid, logout, refreshProfile, saveProfileUpdates } =
    useAuth();
  const [route, setRoute] = useState<AppRoute>('landing');
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);

  const handleSyncPreferences = useCallback(
    async (partial: Partial<GameSettings>) => {
      await saveProfileUpdates({
        preferences: {
          soundEnabled: partial.soundEnabled,
          reducedMotion: partial.reducedMotion,
          fontSize: partial.fontSize,
          density: partial.density,
        },
      });
    },
    [saveProfileUpdates]
  );

  const game = useGameState({
    userId: user?.uid ?? null,
    isVerified: isVerified && isPaid,
    hasPaidPlan: isPaid,
    authReady,
    profile,
    onSyncPreferences: user && isPaid ? handleSyncPreferences : undefined,
  });

  const openCompany = (companyId: string) => {
    setSelectedCompanyId(companyId);
    setRoute('company');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigate = (next: AppRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-app text-ink flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-accent" />
          <p className="text-sm text-muted">Preparing TRADE-O-PHOBIA…</p>
        </div>
      </div>
    );
  }

  // Dedicated Google Sign-In screen
  if (!user && route === 'auth') {
    return (
      <AuthScreen
        onBackToLanding={() => setRoute('landing')}
        onAuthenticated={() => {
          setRoute('home');
        }}
      />
    );
  }

  // Unauthenticated users can view Landing or ₹49 Subscription info only (zero guest access)
  if (!user && route === 'plans') {
    return (
      <div className="min-h-screen bg-app text-ink px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-3xl mx-auto mb-4">
          <button
            type="button"
            onClick={() => setRoute('landing')}
            className="text-sm font-medium text-muted hover:text-ink cursor-pointer"
          >
            ← Back to overview
          </button>
        </div>
        <PlansPage
          mode="public"
          isSignedIn={false}
          onSignIn={() => setRoute('auth')}
        />
      </div>
    );
  }

  if (!user) {
    return (
      <LandingPage
        companies={game.state.companies}
        onSignIn={() => setRoute('auth')}
        onOpenPlans={() => setRoute('plans')}
      />
    );
  }

  // Signed in, waiting briefly for profile doc if not yet hydrated
  if (!profile || profile.uid !== user.uid) {
    return (
      <div className="min-h-screen bg-app text-ink flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-accent" />
          <p className="text-sm text-muted">Checking your subscription status…</p>
        </div>
      </div>
    );
  }

  // Strict paywall: block everything until plan is set to "paid" in Firebase
  if (!isPaid) {
    return (
      <div className="min-h-screen bg-app text-ink px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <PlansPage
          mode="locked"
          userId={user.uid}
          userEmail={user.email ?? undefined}
          isSignedIn
          onSignIn={() => setRoute('auth')}
          onRefreshPlan={refreshProfile}
          onSignOut={() => {
            void logout().then(() => {
              setRoute('landing');
            });
          }}
        />
      </div>
    );
  }

  const activeRoute: AppRoute = route === 'landing' || route === 'auth' ? 'home' : route;
  const activeCompany =
    game.state.companies.find((c) => c.id === selectedCompanyId) ?? game.state.companies[0];

  const displayName =
    profile.displayName ?? user.displayName ?? user.email?.split('@')[0] ?? 'Player';
  const email = user.email ?? '';

  return (
    <AppShell
      route={activeRoute}
      onNavigate={navigate}
      round={game.state.round}
      marketCondition={game.marketCondition}
      virtualCredits={game.state.virtualCredits}
      currentLevel={game.progression.currentLevel}
      onAdvanceRound={game.advanceRound}
      events={game.state.events}
      reviewedEventIds={game.state.reviewedEventIds}
      onReviewEvent={game.markEventReviewed}
      displayName={displayName}
      email={email}
      photoURL={user.photoURL ?? profile.photoURL}
      isGuest={false}
      onOpenAuth={() => setRoute('auth')}
      onSignOut={() => {
        void logout().then(() => {
          setRoute('landing');
        });
      }}
    >
      {game.cloudLoading ? (
        <div className="py-24 flex flex-col items-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-accent" />
          <p className="text-sm text-muted">Syncing your saved market state…</p>
        </div>
      ) : (
        <>
          {activeRoute === 'home' && (
            <HomePage
              displayName={displayName}
              round={game.state.round}
              marketCondition={game.marketCondition}
              metrics={game.metrics}
              companies={game.state.companies}
              events={game.state.events}
              reviewedEventIds={game.state.reviewedEventIds}
              completedLessons={game.state.completedLessons}
              completedScenariosCount={Object.keys(game.state.completedScenarios).length}
              currentLevel={game.progression.currentLevel}
              onAdvanceRound={game.advanceRound}
              onOpenCompany={openCompany}
              onNavigate={navigate}
              onReviewEvent={game.markEventReviewed}
            />
          )}

          {activeRoute === 'explore' && (
            <ExplorePage
              companies={game.state.companies}
              holdings={game.state.holdings}
              watchlist={game.state.watchlist}
              onToggleWatchlist={game.toggleWatchlist}
              onOpenCompany={openCompany}
            />
          )}

          {activeRoute === 'company' && (
            <CompanyDetailPage
              company={activeCompany}
              virtualCredits={game.state.virtualCredits}
              holding={game.state.holdings[activeCompany.id]}
              watched={game.state.watchlist.includes(activeCompany.id)}
              events={game.state.events}
              reviewedEventIds={game.state.reviewedEventIds}
              onBack={() => navigate('explore')}
              onToggleWatchlist={game.toggleWatchlist}
              onExecuteAction={game.performVirtualAction}
              onReviewEvent={game.markEventReviewed}
            />
          )}

          {activeRoute === 'portfolio' && (
            <PortfolioPage
              metrics={game.metrics}
              holdings={game.state.holdings}
              companies={game.state.companies}
              transactions={game.state.transactions}
              onOpenCompany={openCompany}
              onExplore={() => navigate('explore')}
              onResetSimulation={game.resetSimulation}
            />
          )}

          {activeRoute === 'scenarios' && (
            <ScenariosPage
              activeScenario={game.state.activeScenario}
              completedScenarios={game.state.completedScenarios}
              onStartScenario={game.startScenario}
              onScenarioAction={game.scenarioAction}
              onAdvanceScenarioRound={game.advanceScenarioRound}
              onSaveReflection={game.saveScenarioReflection}
              onExitScenario={game.exitScenario}
            />
          )}

          {activeRoute === 'academy' && (
            <AcademyPage
              completedLessons={game.state.completedLessons}
              quizScores={game.state.quizScores}
              onCompleteLesson={game.markLessonComplete}
              onRecordQuiz={game.recordQuizScore}
            />
          )}

          {activeRoute === 'progress' && (
            <ProgressPage
              progression={game.progression}
              completedLessons={game.state.completedLessons}
              quizScores={game.state.quizScores}
              completedScenarios={game.state.completedScenarios}
              reviewedEventsCount={game.state.reviewedEventIds.length}
            />
          )}

          {activeRoute === 'plans' && (
            <PlansPage
              mode="active"
              userId={user.uid}
              userEmail={user.email ?? undefined}
              isSignedIn
              onSignIn={() => setRoute('auth')}
              onSignOut={() => {
                void logout().then(() => {
                  setRoute('landing');
                });
              }}
            />
          )}

          {activeRoute === 'settings' && (
            <SettingsPage
              settings={game.state.settings}
              cloudSynced={game.cloudSynced}
              onUpdateSettings={game.updateSettings}
              onResetSimulation={game.resetSimulation}
              onDeleteGuestData={game.deleteAllLocalData}
              onOpenAuth={() => setRoute('auth')}
              onOpenPlans={() => navigate('plans')}
            />
          )}
        </>
      )}

      {/* Centered Toast Notification */}
      {game.toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-ink text-white text-sm font-medium soft-shadow whitespace-nowrap max-w-[92vw] truncate"
        >
          {game.toast.message}
        </div>
      )}
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <WorkspaceApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
