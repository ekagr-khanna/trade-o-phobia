import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Instagram, Lock, Phone, RefreshCw, ShieldCheck } from 'lucide-react';

interface PlansPageProps {
  mode?: 'public' | 'locked' | 'active';
  userId?: string;
  userEmail?: string;
  isSignedIn: boolean;
  onSignIn: () => void;
  onSignOut?: () => void;
  onRefreshPlan?: () => Promise<boolean>;
}

const SUBSCRIPTION = {
  name: 'TRADE-O-PHOBIA Subscription',
  price: '₹49',
  subtitle: 'Full access to the fictional market-learning experience with direct support from the SOUEL team.',
  highlights: [
    'Complete fictional market simulator & portfolio lab',
    'All 10 structured Academy learning chapters',
    'Early access to upcoming authored market scenarios',
    'Direct support via phone or Instagram',
  ],
};

const CONTACT_CHANNELS = [
  {
    id: 'phone',
    label: 'Call us',
    value: '+919910388194',
    actionLabel: 'Call',
    href: 'tel:+919910388194',
    icon: 'phone' as const,
    external: false,
  },
  {
    id: 'ig-code',
    label: 'Instagram',
    value: '@code.gambit',
    actionLabel: 'Message',
    href: 'https://instagram.com/code.gambit',
    icon: 'instagram' as const,
    external: true,
  },
  {
    id: 'ig-souel',
    label: 'Instagram',
    value: '@souel.in',
    actionLabel: 'Message',
    href: 'https://instagram.com/souel.in',
    icon: 'instagram' as const,
    external: true,
  },
];

export function PlansPage({
  mode = 'public',
  userId,
  userEmail,
  isSignedIn,
  onSignIn,
  onSignOut,
  onRefreshPlan,
}: PlansPageProps) {
  const [copied, setCopied] = useState(false);
  const [checking, setChecking] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const isLocked = mode === 'locked';
  const isActive = mode === 'active';

  const handleCopySummary = async () => {
    const parts = [`${SUBSCRIPTION.name} (${SUBSCRIPTION.price})`];
    if (userEmail) parts.push(`Email: ${userEmail}`);
    if (userId) parts.push(`UID: ${userId}`);
    try {
      await navigator.clipboard.writeText(parts.join(' | '));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard unavailable in restricted browser context
    }
  };

  const handleCheckStatus = async () => {
    if (!onRefreshPlan || checking) return;
    setChecking(true);
    setStatusNote(null);
    try {
      const unlocked = await onRefreshPlan();
      if (!unlocked) {
        setStatusNote('Your plan is still set to Free. Once we update it in Firebase, access unlocks automatically.');
      }
    } catch {
      setStatusNote('Could not check your subscription right now. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto animate-rise">
      {/* Header */}
      <section className="space-y-2.5 pt-2">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          {isLocked ? (
            <>
              <Lock className="w-3.5 h-3.5" />
              Subscription required to unlock access
            </>
          ) : isActive ? (
            <>
              <Check className="w-3.5 h-3.5 text-gain" />
              <span className="text-gain">Paid subscription active</span>
            </>
          ) : (
            'Call-to-subscribe · No online payment forms'
          )}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
          {isLocked
            ? 'Activate your ₹49 subscription'
            : isActive
              ? 'Your subscription is active'
              : 'One simple subscription'}
        </h1>
        <p className="text-[15.5px] text-muted leading-relaxed max-w-2xl">
          {isLocked
            ? 'Your Google account is signed in, but the simulator, companies, portfolio, scenarios, and Academy stay locked until your ₹49 plan is activated by the SOUEL team in Firebase.'
            : isActive
              ? 'You have full access to the entire TRADE-O-PHOBIA learning world. Reach out anytime using the official SOUEL details below.'
              : 'Access to TRADE-O-PHOBIA requires the ₹49 subscription. Call or message us with your account email to activate your plan in Firebase.'}
        </p>
      </section>

      {/* Account info & live check banner when locked */}
      {isLocked && (
        <section className="rounded-2xl bg-card border border-line p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                Signed-in account
              </p>
              <p className="text-sm font-semibold text-ink truncate">
                {userEmail || 'Google account'}
              </p>
              {userId && (
                <p className="text-xs text-muted font-mono truncate">UID: {userId}</p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {onRefreshPlan && (
                <button
                  type="button"
                  onClick={() => void handleCheckStatus()}
                  disabled={checking}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-app border border-line text-xs font-semibold text-ink hover:bg-surface transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
                  {checking ? 'Checking…' : 'Check activation status'}
                </button>
              )}
              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="px-3.5 py-2 rounded-xl border border-line bg-card text-xs font-medium text-muted hover:text-ink hover:bg-surface transition-colors cursor-pointer"
                >
                  Sign out
                </button>
              )}
            </div>
          </div>
          {statusNote && (
            <p className="text-xs text-muted leading-relaxed pt-2 border-t border-line">
              {statusNote}
            </p>
          )}
        </section>
      )}

      {/* Single ₹49 Subscription Card */}
      <section>
        <article className="rounded-[24px] p-6 sm:p-8 bg-card border border-ink soft-shadow space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-lg">
              <div className="inline-flex items-center gap-2">
                <h2 className="font-display text-2xl font-semibold text-ink">
                  {SUBSCRIPTION.name}
                </h2>
              </div>
              <p className="text-sm text-muted leading-relaxed">{SUBSCRIPTION.subtitle}</p>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <p className="font-display text-4xl font-semibold text-ink tabular-nums tracking-tight">
                {SUBSCRIPTION.price}
              </p>
              <p className="text-xs font-medium text-muted mt-0.5">Rupees 49 only</p>
            </div>
          </div>

          <ul className="grid sm:grid-cols-2 gap-3 pt-4 border-t border-line">
            {SUBSCRIPTION.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-ink/85">
                <Check className="w-4 h-4 text-gain shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-line">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] ${
                isActive ? 'text-gain' : 'text-accent'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              {isActive ? 'Active on your account' : 'Only available plan'}
            </span>
            <button
              type="button"
              onClick={() => void handleCopySummary()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accent/92 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied
                ? 'Details copied'
                : userId
                  ? 'Copy ₹49 plan, email & UID'
                  : 'Copy ₹49 plan & email'}
            </button>
          </div>
        </article>
      </section>

      {/* Arrange Payment Contact Section */}
      <section className="space-y-4 pt-1">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink">
            Arrange subscription payment
          </h2>
          <p className="text-sm text-muted mt-0.5">
            Reach out using any of the official details below to pay{' '}
            <strong className="text-ink font-semibold">{SUBSCRIPTION.price}</strong> and activate
            your subscription.
          </p>
        </div>

        <div className="space-y-3">
          {CONTACT_CHANNELS.map((channel) => (
            <div
              key={channel.id}
              className="rounded-2xl bg-card border border-line px-5 py-4 flex items-center justify-between gap-4 hover:border-ink/20 transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    channel.icon === 'phone'
                      ? 'bg-[#FDF0E6] text-[#C26227]'
                      : 'bg-[#FCEEF4] text-[#B83B73]'
                  }`}
                >
                  {channel.icon === 'phone' ? (
                    <Phone className="w-5 h-5" />
                  ) : (
                    <Instagram className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-ink">{channel.label}</p>
                  <p className="text-sm text-muted font-mono truncate">{channel.value}</p>
                </div>
              </div>

              <a
                href={channel.href}
                target={channel.external ? '_blank' : undefined}
                rel={channel.external ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-app border border-line text-sm font-semibold text-ink hover:bg-surface transition-colors whitespace-nowrap shrink-0"
              >
                {channel.actionLabel}
                <ArrowUpRight className="w-4 h-4 text-muted" />
              </a>
            </div>
          ))}
        </div>

        {/* Footer note matching reference screenshot */}
        <div className="pt-3 space-y-3">
          <p className="text-sm text-muted leading-relaxed">
            Tell us your account email
            {userEmail ? (
              <>
                {' '}
                (<span className="font-mono text-ink font-medium">{userEmail}</span>)
              </>
            ) : null}{' '}
            and mention the {SUBSCRIPTION.name} ({SUBSCRIPTION.price}) when you contact us.
            TRADE-O-PHOBIA does not collect payment details on this website.
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
            <span className="inline-flex items-center gap-1.5 text-xs text-muted">
              <ShieldCheck className="w-4 h-4 text-gain shrink-0" />
              Virtual SIM CREDITS cannot be purchased, withdrawn, or redeemed for money.
            </span>

            {isSignedIn && onSignOut ? (
              <button
                type="button"
                onClick={onSignOut}
                className="px-3.5 py-1.5 rounded-lg border border-line bg-card text-xs font-medium text-ink hover:bg-surface transition-colors cursor-pointer"
              >
                Sign out
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="text-xs font-semibold text-accent hover:underline cursor-pointer"
              >
                Sign in with Google first
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
