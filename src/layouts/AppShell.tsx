import React, { useState, useRef, useEffect } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Compass,
  CreditCard,
  FastForward,
  Home,
  Layers,
  LogOut,
  PieChart,
  Settings,
  X,
} from 'lucide-react';
import type {
  AppRoute,
  MarketCondition,
  MarketEventRecord,
  ProgressionLevel,
} from '../types/market';
import { formatCredits } from '../utils/format';
import { BrandLogo } from '../components/BrandLogo';
import { EventFeedCard } from '../components/EventFeedCard';

interface AppShellProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  round: number;
  marketCondition: MarketCondition;
  virtualCredits: number;
  currentLevel: ProgressionLevel;
  onAdvanceRound: () => void;
  events: MarketEventRecord[];
  reviewedEventIds: string[];
  onReviewEvent: (eventId: string) => void;
  displayName: string;
  email: string;
  photoURL?: string;
  onSignOut: () => void;
  isGuest?: boolean;
  onOpenAuth?: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ route: AppRoute; label: string; icon: React.FC<{ className?: string }> }> = [
  { route: 'home', label: 'Home', icon: Home },
  { route: 'explore', label: 'Explore', icon: Compass },
  { route: 'portfolio', label: 'Portfolio', icon: PieChart },
  { route: 'scenarios', label: 'Scenarios', icon: Layers },
  { route: 'academy', label: 'Academy', icon: BookOpen },
  { route: 'progress', label: 'Progress', icon: Award },
  { route: 'plans', label: 'Subscribe', icon: CreditCard },
];

export const AppShell: React.FC<AppShellProps> = ({
  route,
  onNavigate,
  round,
  marketCondition,
  virtualCredits,
  currentLevel,
  onAdvanceRound,
  events,
  reviewedEventIds,
  onReviewEvent,
  displayName,
  email,
  photoURL,
  onSignOut,
  isGuest = false,
  onOpenAuth,
  children,
}) => {
  const [eventsOpen, setEventsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const unreadCount = events.filter((e) => !reviewedEventIds.includes(e.id)).length;
  const activeRoute: AppRoute = route === 'company' ? 'explore' : route;
  const initials = (displayName || 'P')
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen bg-app text-ink flex flex-col">
      {/* Top Horizontal Navigation */}
      <header className="sticky top-0 z-40 bg-app/92 backdrop-blur-md border-b border-line">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-8 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="focus:outline-none cursor-pointer shrink-0"
              aria-label="Go to Home"
            >
              <BrandLogo compact />
            </button>

            <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
              {NAV_ITEMS.map(({ route: itemRoute, label }) => {
                const active = activeRoute === itemRoute;
                return (
                  <button
                    key={itemRoute}
                    type="button"
                    onClick={() => onNavigate(itemRoute)}
                    className={`px-3.5 py-2 rounded-full text-[14px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-accent-soft text-accent'
                        : 'text-muted hover:text-ink hover:bg-surface/70'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Utilities */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 text-[13px] text-muted pr-2 border-r border-line whitespace-nowrap">
              <span className="font-mono font-medium text-ink tabular-nums">Round {round}</span>
              <span aria-hidden="true">·</span>
              <span>{marketCondition}</span>
            </div>

            <button
              type="button"
              onClick={onAdvanceRound}
              aria-label="Next Round"
              title="Advance to next round"
              className="inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-3.5 sm:py-2 rounded-full bg-accent text-white text-[13px] font-semibold hover:bg-accent/92 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Next Round</span>
            </button>

            <button
              type="button"
              onClick={() => setEventsOpen(true)}
              aria-label={`Open market events (${unreadCount} unread)`}
              className="relative w-9 h-9 rounded-full bg-card border border-line flex items-center justify-center text-muted hover:text-ink hover:border-ink/20 transition-colors shrink-0 cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-accent text-white text-[10px] font-semibold flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {isGuest ? (
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-3.5 py-2 rounded-full bg-card border border-line text-ink text-[13px] font-semibold hover:bg-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign in
              </button>
            ) : (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-label="Account menu"
                  className="w-9 h-9 rounded-full bg-accent-soft border border-accent/25 text-accent text-xs font-semibold flex items-center justify-center overflow-hidden shrink-0 cursor-pointer hover:border-accent/50 transition-colors"
                >
                  {photoURL ? (
                    <img src={photoURL} alt="" className="w-full h-full object-cover" />
                  ) : (
                    initials
                  )}
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-card border border-line rounded-2xl soft-shadow p-2 z-50">
                    <div className="px-3 py-2.5 border-b border-line">
                      <p className="text-sm font-semibold text-ink truncate">{displayName}</p>
                      <p className="text-xs text-muted truncate">{email}</p>
                      <p className="text-xs text-accent font-medium mt-1.5">
                        {currentLevel.title} · {formatCredits(virtualCredits)}
                      </p>
                    </div>
                    <div className="py-1">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onNavigate('progress');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-ink hover:bg-surface transition-colors cursor-pointer"
                      >
                        <Award className="w-4 h-4 text-muted" />
                        Progress & Badges
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onNavigate('plans');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-ink hover:bg-surface transition-colors cursor-pointer"
                      >
                        <CreditCard className="w-4 h-4 text-muted" />
                        Subscription (₹49)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onNavigate('settings');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-ink hover:bg-surface transition-colors cursor-pointer"
                      >
                        <Settings className="w-4 h-4 text-muted" />
                        Preferences & Security
                      </button>
                    </div>
                    <div className="pt-1 border-t border-line">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onSignOut();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-loss hover:bg-[#FCEEEF] transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-12">
        {children}
      </main>

      {/* Subtle Editorial Footer */}
      <footer className="hidden lg:block border-t border-line bg-app">
        <div className="max-w-[1320px] mx-auto px-8 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
          <span>
            TRADE-O-PHOBIA · A fictional market-learning game by <strong className="text-ink font-semibold">SOUEL</strong>
          </span>
          <span>
            All companies, prices & events are simulated · Virtual SIM CREDITS have zero monetary value
          </span>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur-md border-t border-line px-2 py-1.5 grid grid-cols-5 gap-1"
      >
        {NAV_ITEMS.slice(0, 5).map(({ route: itemRoute, label, icon: Icon }) => {
          const active = activeRoute === itemRoute;
          return (
            <button
              key={itemRoute}
              type="button"
              onClick={() => onNavigate(itemRoute)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[11px] font-medium cursor-pointer transition-colors ${
                active ? 'text-accent bg-accent-soft/70' : 'text-muted'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Events Slide-Over Drawer */}
      {eventsOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            type="button"
            aria-label="Close events drawer"
            onClick={() => setEventsOpen(false)}
            className="absolute inset-0 bg-[#242235]/28 backdrop-blur-[2px] cursor-pointer"
          />
          <aside className="relative z-10 w-full max-w-md bg-app border-l border-line h-full flex flex-col soft-shadow">
            <div className="px-6 py-5 border-b border-line flex items-center justify-between bg-card">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">Market Events</h2>
                <p className="text-xs text-muted mt-0.5">
                  Simulated stories shaping fictional company values
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEventsOpen(false)}
                aria-label="Close events"
                className="w-8 h-8 rounded-full bg-surface text-muted hover:text-ink flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {events.length === 0 ? (
                <p className="text-sm text-muted py-12 text-center">
                  Advance a round to see new simulated events unfold.
                </p>
              ) : (
                events.slice(0, 18).map((ev) => (
                  <EventFeedCard
                    key={ev.id}
                    event={ev}
                    reviewed={reviewedEventIds.includes(ev.id)}
                    onReview={onReviewEvent}
                  />
                ))
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
