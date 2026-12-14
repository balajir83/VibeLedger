import { useLedger } from '../context/LedgerContext';
import { BrandMark } from './BrandMark';

export function SplashView() {
  const { setViewMode, openOnboarding } = useLedger();

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col justify-center items-center p-gutter-md md:p-gutter-lg">
      <div className="w-full max-w-md min-h-[640px] bg-light-surface text-light-on-surface flex flex-col justify-between rounded-lg border border-light-outline-variant p-gutter-lg bg-light-surface-container-lowest/40">
        {/* Top Security Bar */}
        <header className="flex items-center justify-between gap-gutter-sm">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-income-container text-on-income-container font-label text-label-sm whitespace-nowrap">
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
              verified_user
            </span>
            OTP + 2FA verified
          </span>
          <span className="font-mono text-mono-md text-light-secondary whitespace-nowrap">
            Web &amp; Mobile
          </span>
        </header>

        {/* Center Brand Hero */}
        <main className="flex flex-col items-center text-center gap-gutter-lg my-auto py-gutter-xl">
          <div className="p-3 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
            <BrandMark className="w-24 h-24" />
          </div>

          <div className="flex flex-col items-center gap-gutter-sm">
            <h1 className="font-display text-display-lg-mobile text-light-primary text-balance">
              VibeLedger
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-xs">
              Track monthly income and daily expenses together—built for Gen Z, adults, and seniors.
            </p>
          </div>

          {/* Age-Inclusive & Family Highlights */}
          <div className="w-full grid grid-cols-3 gap-gutter-sm text-left">
            <div className="p-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-1">
              <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                group
              </span>
              <span className="font-label text-label-sm text-light-on-surface">All ages</span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Gen Z to Senior
              </span>
            </div>
            <div className="p-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-1">
              <span className="material-symbols-outlined text-[18px] text-income" aria-hidden="true">
                bar_chart
              </span>
              <span className="font-label text-label-sm text-light-on-surface">MoM insights</span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                User-wise split
              </span>
            </div>
            <div className="p-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-1">
              <span className="material-symbols-outlined text-[18px] text-light-secondary" aria-hidden="true">
                qr_code_2
              </span>
              <span className="font-label text-label-sm text-light-on-surface">Family code</span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Instant sync
              </span>
            </div>
          </div>
        </main>

        {/* Bottom Onboarding Actions */}
        <footer className="flex flex-col gap-gutter-sm">
          <button
            type="button"
            onClick={() => openOnboarding(1)}
            className="w-full inline-flex items-center justify-center px-gutter-md py-3 rounded bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-secondary hover:border-light-secondary font-label text-label-lg transition-colors cursor-pointer"
          >
            Get started with OTP
          </button>
          <button
            type="button"
            onClick={() => openOnboarding(3)}
            className="w-full inline-flex items-center justify-center px-gutter-md py-3 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low font-label text-label-lg transition-colors cursor-pointer"
          >
            Join with family code
          </button>
          <button
            type="button"
            onClick={() => setViewMode('app')}
            className="w-full py-1.5 text-center font-body text-body-sm text-light-secondary hover:text-light-primary transition-colors cursor-pointer"
          >
            Open active household dashboard
          </button>
          <p className="text-center font-body text-body-sm text-light-on-surface-variant pt-1">
            Protected by dual Email &amp; Mobile OTP verification
          </p>
        </footer>
      </div>
    </div>
  );
}
