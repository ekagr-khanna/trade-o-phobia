import { useState } from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { BrandLogo } from '../BrandLogo';
import { SafeImage } from '../SafeImage';
import { GoogleSignInButton } from './GoogleSignInButton';

interface AuthScreenProps {
  onBackToLanding: () => void;
  onAuthenticated: () => void;
}

export function AuthScreen({ onBackToLanding, onAuthenticated }: AuthScreenProps) {
  const { loginWithGoogle } = useAuth();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-app text-ink grid lg:grid-cols-[1.05fr_0.95fr]">
      {/* Left editorial visual column */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 overflow-hidden bg-[#ECE9F4] border-r border-line">
        <SafeImage
          src="/src/assets/images/editorial_auth_backdrop_1798718740557.jpg"
          alt="Sunlit architectural reading atrium with calm geometric light"
          className="absolute inset-0 w-full h-full object-cover"
          aspectClass=""
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#242235]/80 via-[#242235]/30 to-[#F6F5F1]/65" />

        <div className="relative z-10 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#242235] bg-white/85 backdrop-blur-sm px-3.5 py-2 rounded-full hover:bg-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to overview
          </button>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#242235] bg-white/85 backdrop-blur-sm px-3.5 py-2 rounded-full">
            A SOUEL Venture
          </span>
        </div>

        <div className="relative z-10 max-w-md space-y-4 text-white">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/80">
            Fictional Market Learning
          </p>
          <h1 className="font-display text-4xl font-semibold leading-tight text-white">
            A fictional market. A world of decisions.
          </h1>
          <p className="text-[15px] leading-relaxed text-white/88">
            Explore 12 invented companies across 8 industries, practice allocation with 50,000
            virtual SIM CREDITS, and keep your learning progress synchronized securely across
            sessions.
          </p>
          <div className="pt-2 flex items-center gap-2 text-xs text-white/85">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>No real money · No brokerage links · Educational simulation only</span>
          </div>
        </div>
      </div>

      {/* Right Google-only sign-in column */}
      <div className="flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-end lg:min-h-[28px]">
          <button
            type="button"
            onClick={onBackToLanding}
            className="lg:hidden inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        </div>

        <div className="w-full max-w-[400px] mx-auto my-12 space-y-6">
          <BrandLogo variant="full" className="h-28 sm:h-32 -ml-3" />
          <div className="space-y-2">
            <h2 className="font-display text-3xl sm:text-[34px] font-semibold text-ink tracking-tight">
              Sign in with Google
            </h2>
            <p className="text-[15px] text-muted leading-relaxed">
              Use your Google account to save your fictional portfolio, scenarios, and Academy
              progress securely with Firebase.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[#FCEEEF] border border-loss/25 text-loss text-sm leading-relaxed"
            >
              {error}
            </div>
          )}

          <div className="space-y-3">
            <GoogleSignInButton
              label="Continue with Google"
              onClick={async () => {
                setError(null);
                await loginWithGoogle();
                onAuthenticated();
              }}
              onError={setError}
            />
            <p className="text-xs text-muted text-center leading-relaxed">
              Start immediately with 50,000 virtual SIM CREDITS. No password to remember.
            </p>
          </div>
        </div>

        <p className="text-xs text-muted text-center">
          TRADE-O-PHOBIA uses virtual SIM CREDITS with zero real-world monetary value.
        </p>
      </div>
    </div>
  );
}
