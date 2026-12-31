import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Instagram, Phone, ShieldCheck } from 'lucide-react';

interface PlansPageProps {
  userEmail?: string;
  isSignedIn: boolean;
  onSignIn: () => void;
  onSignOut?: () => void;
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

export function PlansPage({ userEmail, isSignedIn, onSignIn, onSignOut }: PlansPageProps) {
  const [copied, setCopied] = useState(false);

  const handleCopySummary = async () => {
    const summary = `${SUBSCRIPTION.name} (${SUBSCRIPTION.price})${
      userEmail ? ` | Account Email: ${userEmail}` : ''
    }`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard unavailable in restricted browser context
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto animate-rise">
      {/* Header */}
      <section className="space-y-2 pt-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          Call-to-subscribe · No online payment forms
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
          One simple subscription
        </h1>
        <p className="text-[15.5px] text-muted leading-relaxed max-w-2xl">
          Subscriptions are arranged directly with the SOUEL team. Call or message us with your
          account email to activate your ₹49 subscription.
        </p>
      </section>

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
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-accent">
              <Check className="w-3.5 h-3.5" />
              Only available plan
            </span>
            <button
              type="button"
              onClick={() => void handleCopySummary()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accent/92 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Details copied' : 'Copy ₹49 plan & email'}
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
