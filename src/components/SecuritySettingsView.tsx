import { useState } from 'react';
import { useLedger } from '../context/LedgerContext';

export function SecuritySettingsView() {
  const {
    household,
    security,
    updateSecurity,
    runSecurityCheck,
    devices,
    signOutDevice,
    openOnboarding,
    setViewMode,
    resetDemoData,
  } = useLedger();

  const [checkedNow, setCheckedNow] = useState(false);
  const [revokeConfirmOpen, setRevokeConfirmOpen] = useState(false);

  const handleRunSecurityCheck = () => {
    runSecurityCheck();
    setCheckedNow(true);
  };

  return (
    <>
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-gutter-md md:px-gutter-lg py-gutter-sm md:py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm md:gap-gutter-md">
        <div className="flex flex-col">
          <h1 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
            Security &amp; privacy settings
          </h1>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            OTP verification, 2FA controls, and age-inclusive household permissions
          </span>
        </div>

        <div className="flex items-center gap-gutter-sm flex-wrap">
          <button
            type="button"
            onClick={() => openOnboarding(1)}
            className="inline-flex items-center justify-center gap-gutter-xs px-3 py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low font-label text-label-lg whitespace-nowrap transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              passkey
            </span>
            <span>OTP &amp; family link flow</span>
          </button>

          <button
            type="button"
            onClick={handleRunSecurityCheck}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-secondary hover:border-light-secondary whitespace-nowrap transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              verified_user
            </span>
            <span className="font-label text-label-lg">
              {checkedNow ? 'Verified just now' : 'Run security check'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Settings Content */}
      <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-[1200px] w-full flex flex-col gap-section">
        {/* Security Verification Status Banner */}
        <section
          aria-label="Security verification status"
          className="p-gutter-md rounded bg-income-container text-on-income-container border border-income flex items-center justify-between gap-gutter-md flex-wrap"
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              verified_user
            </span>
            <div className="flex flex-col">
              <span className="font-title text-title-md">All security checks verified</span>
              <span className="font-body text-body-sm">{security.lastVerifiedLabel}</span>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-light-surface-container-lowest text-income border border-income font-label text-label-lg whitespace-nowrap">
            100% Protected
          </span>
        </section>

        {/* 2-Column Settings Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
          {/* Left Column: OTP & 2FA Verification */}
          <section
            aria-label="OTP and two-factor authentication"
            className="lg:col-span-6 p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
          >
            <h2 className="font-headline text-headline-md text-light-on-surface">
              OTP &amp; 2FA verification
            </h2>

            <div className="flex flex-col gap-gutter-sm divide-y divide-light-outline-variant">
              <div className="py-2 flex items-center justify-between gap-gutter-sm">
                <div className="flex flex-col">
                  <span className="font-label text-label-lg text-light-on-surface">Email ID</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {household.userEmail}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-income-container text-on-income-container font-body text-body-sm whitespace-nowrap">
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    check_circle
                  </span>
                  <span>OTP Verified</span>
                </span>
              </div>

              <div className="pt-3 pb-2 flex items-center justify-between gap-gutter-sm">
                <div className="flex flex-col">
                  <span className="font-label text-label-lg text-light-on-surface">
                    Mobile number
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {household.userMobile}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-income-container text-on-income-container font-body text-body-sm whitespace-nowrap">
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    check_circle
                  </span>
                  <span>SMS Verified</span>
                </span>
              </div>

              <label className="pt-3 pb-2 flex items-center justify-between gap-gutter-sm cursor-pointer">
                <div className="flex flex-col">
                  <span className="font-label text-label-lg text-light-on-surface">
                    Require OTP on new device
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Send email &amp; SMS code before sign-in
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={security.requireOtpNewDevice}
                  onChange={(e) => updateSecurity({ requireOtpNewDevice: e.target.checked })}
                  className="rounded-sm text-light-primary focus:ring-light-primary cursor-pointer"
                />
              </label>

              <label className="pt-3 pb-2 flex items-center justify-between gap-gutter-sm cursor-pointer">
                <div className="flex flex-col">
                  <span className="font-label text-label-lg text-light-on-surface">
                    Passkey &amp; biometric lock
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Face ID / Touch ID on mobile app
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={security.passkeyBiometric}
                  onChange={(e) => updateSecurity({ passkeyBiometric: e.target.checked })}
                  className="rounded-sm text-light-primary focus:ring-light-primary cursor-pointer"
                />
              </label>

              <label className="pt-3 flex items-center justify-between gap-gutter-sm cursor-pointer">
                <div className="flex flex-col">
                  <span className="font-label text-label-lg text-light-on-surface">
                    Large transaction SMS alert
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Notify household for entries over $500
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={security.largeTxSmsAlert}
                  onChange={(e) => updateSecurity({ largeTxSmsAlert: e.target.checked })}
                  className="rounded-sm text-light-primary focus:ring-light-primary cursor-pointer"
                />
              </label>
            </div>
          </section>

          {/* Right Column: Age-Inclusive Household Access & Active Sessions */}
          <div className="lg:col-span-6 flex flex-col gap-section">
            <section
              aria-label="Age-inclusive family access"
              className="p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  All-age access controls
                </h2>
                <span className="font-mono text-mono-md text-light-secondary">{household.code}</span>
              </div>

              <ul className="divide-y divide-light-outline-variant">
                <li className="py-2.5 flex items-center justify-between gap-gutter-sm">
                  <div className="flex flex-col">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Chloe Hayes (Gen Z · 21)
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Standard view · Log &amp; view consolidated
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface whitespace-nowrap">
                    Contributor
                  </span>
                </li>
                <li className="py-2.5 flex items-center justify-between gap-gutter-sm">
                  <div className="flex flex-col">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Arthur Hayes (Senior · 68)
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      High-legibility mode · Protected from code edits
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface whitespace-nowrap">
                    Guided
                  </span>
                </li>
                <li className="py-2.5 flex items-center justify-between gap-gutter-sm">
                  <div className="flex flex-col">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Liam Hayes (Adult · 36)
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Full household &amp; category management
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface whitespace-nowrap">
                    Co-Admin
                  </span>
                </li>
              </ul>

              <label className="pt-2 border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm cursor-pointer">
                <span className="font-body text-body-md text-light-on-surface">
                  Require admin approval for new family code joins
                </span>
                <input
                  type="checkbox"
                  checked={security.requireAdminApproval}
                  onChange={(e) => updateSecurity({ requireAdminApproval: e.target.checked })}
                  className="rounded-sm text-light-primary focus:ring-light-primary cursor-pointer"
                />
              </label>
            </section>

            {/* Active Verified Sessions */}
            <section
              aria-label="Verified devices"
              className="p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Verified devices
                </h2>
                <button
                  type="button"
                  onClick={() => setViewMode('splash')}
                  className="font-body text-body-sm text-light-secondary hover:text-light-primary cursor-pointer"
                >
                  Open splash screen
                </button>
              </div>
              <ul className="divide-y divide-light-outline-variant">
                {devices.map((dev) => (
                  <li
                    key={dev.id}
                    className="py-2.5 flex items-center justify-between gap-gutter-sm"
                  >
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      <span
                        className="material-symbols-outlined text-[20px] text-light-secondary shrink-0"
                        aria-hidden="true"
                      >
                        {dev.icon}
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-label text-label-lg text-light-on-surface truncate">
                          {dev.name}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                          {dev.location}
                        </span>
                      </div>
                    </div>
                    {dev.isCurrent ? (
                      <span className="px-2 py-0.5 rounded bg-income-container text-on-income-container font-body text-body-sm whitespace-nowrap">
                        Active
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={dev.signedOut}
                        onClick={() => signOutDevice(dev.id)}
                        className="px-2.5 py-1 rounded bg-light-surface-container-low border border-light-outline-variant hover:bg-light-surface-container font-body text-body-sm text-light-on-surface disabled:opacity-60 cursor-pointer whitespace-nowrap"
                      >
                        {dev.signedOut ? 'Signed out' : 'Sign out'}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        {/* Isolated Destructive Actions */}
        <section
          aria-label="Account and household reset"
          className="p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-between gap-gutter-md flex-wrap"
        >
          <div className="flex flex-col">
            <h2 className="font-title text-title-md text-light-error">
              Revoke family code or unlink login
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Unlinking removes your personal income and expenses from the consolidated household
              view.
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={resetDemoData}
              className="px-3 py-2 rounded bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container font-label text-label-lg transition-colors cursor-pointer"
            >
              Reset demo ledger
            </button>
            <button
              type="button"
              onClick={() => setRevokeConfirmOpen(true)}
              className="px-gutter-md py-2 rounded bg-light-error-container text-light-on-error-container border border-light-error hover:bg-light-error hover:text-light-on-error font-label text-label-lg transition-colors cursor-pointer"
            >
              Revoke family code
            </button>
          </div>
        </section>
      </main>

      {revokeConfirmOpen && (
        <div
          className="fixed inset-0 z-30 bg-light-inverse-surface/60 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="revoke-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRevokeConfirmOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md">
            <h2 id="revoke-title" className="font-headline text-headline-md text-light-error">
              Revoke {household.code} and re-link?
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              This will unlink your current household session and take you to the OTP &amp; Family
              Code setup flow to link or create a new household code.
            </p>
            <div className="flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setRevokeConfirmOpen(false)}
                className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-lg text-light-on-surface cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setRevokeConfirmOpen(false);
                  openOnboarding(3);
                }}
                className="px-gutter-md py-2 rounded bg-light-error text-light-on-error font-label text-label-lg cursor-pointer"
              >
                Continue to re-link
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
