import React, { useEffect, useState } from 'react';
import { useLedger } from '../context/LedgerContext';
import { BrandMark } from './BrandMark';

export function OtpOnboardingView() {
  const { household, updateHousehold, onboardingInitialStep, setViewMode, setActiveTab } =
    useLedger();

  const [step, setStep] = useState<number>(onboardingInitialStep);
  const [name, setName] = useState(household.userName);
  const [email, setEmail] = useState(household.userEmail);
  const [mobile, setMobile] = useState(household.userMobile);
  const [ageGroup, setAgeGroup] = useState(household.userAgeGroup);

  const [emailOtp, setEmailOtp] = useState('482910');
  const [mobileOtp, setMobileOtp] = useState('739204');
  const [resendSeconds, setResendSeconds] = useState(28);

  const [familyTab, setFamilyTab] = useState<'join' | 'create'>('join');
  const [joinCode, setJoinCode] = useState(household.code);
  const [role, setRole] = useState('Spouse / Partner');
  const [newHouseName, setNewHouseName] = useState(household.name);
  const [newShareCode] = useState('FAM-7824');
  const [copiedNew, setCopiedNew] = useState(false);

  useEffect(() => {
    setStep(onboardingInitialStep);
  }, [onboardingInitialStep]);

  useEffect(() => {
    if (step !== 2 || resendSeconds <= 0) return;
    const timer = setInterval(() => {
      setResendSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step, resendSeconds]);

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setResendSeconds(28);
    setStep(2);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(3);
  };

  const handleFinishLink = (mode: 'join' | 'create') => {
    const cleanName = name.trim() || 'Maya Hayes';
    const parts = cleanName.split(/\s+/);
    const initials = ((parts[0]?.[0] || 'M') + (parts[1]?.[0] || '')).toUpperCase();

    updateHousehold({
      userName: cleanName,
      userInitials: initials,
      userEmail: email.trim() || household.userEmail,
      userMobile: mobile.trim() || household.userMobile,
      userAgeGroup: ageGroup,
      code: mode === 'join' ? joinCode.trim().toUpperCase() || 'FAM-3104' : newShareCode,
      name: mode === 'join' ? household.name : newHouseName.trim() || 'Hayes Household',
    });

    setActiveTab('dashboard');
    setViewMode('app');
  };

  const handleCopyNew = () => {
    navigator.clipboard?.writeText(newShareCode).catch(() => {});
    setCopiedNew(true);
    setTimeout(() => setCopiedNew(false), 1800);
  };

  const stepsMeta = [
    { num: 1, title: 'Email & mobile ID', desc: 'Register your login details' },
    { num: 2, title: 'Dual OTP confirmation', desc: 'Verify email & SMS codes' },
    { num: 3, title: 'Family member code', desc: 'Link to consolidated dashboard' },
  ];

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col justify-center items-center p-gutter-md md:p-gutter-lg">
      <div className="w-full max-w-4xl flex items-center justify-between mb-gutter-md">
        <button
          type="button"
          onClick={() => setViewMode('app')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container font-label text-label-lg text-light-on-surface transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span>Back to dashboard</span>
        </button>
        <button
          type="button"
          onClick={() => setViewMode('splash')}
          className="font-body text-body-sm text-light-secondary hover:text-light-primary transition-colors cursor-pointer"
        >
          View welcome screen
        </button>
      </div>

      <main className="w-full max-w-4xl rounded bg-light-surface-container-lowest border border-light-outline-variant grid grid-cols-12 overflow-hidden">
        {/* Left Rail: Brand & 3-Step Checklist */}
        <aside className="col-span-12 md:col-span-5 bg-light-surface-container-low border-b md:border-b-0 md:border-r border-light-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col justify-between gap-gutter-xl">
          <div className="flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <BrandMark className="w-9 h-9" />
                <span className="font-headline text-headline-md text-light-primary">
                  VibeLedger
                </span>
              </div>
              <span className="md:hidden font-body text-body-sm text-light-secondary tabular-nums">
                Step {step} of 3
              </span>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
                Shared household ledger
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Verify your email ID and mobile number, then map your login to a family code for
                consolidated monthly tracking.
              </p>
            </div>

            {/* Interactive Step Indicators */}
            <ol className="flex flex-col gap-gutter-sm" aria-label="Onboarding steps">
              {stepsMeta.map((s) => {
                const active = step === s.num;
                return (
                  <li key={s.num}>
                    <button
                      type="button"
                      onClick={() => setStep(s.num)}
                      className={`w-full text-left p-gutter-sm rounded flex items-center gap-gutter-sm transition-colors cursor-pointer ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center font-label text-label-lg tabular-nums ${
                          active
                            ? 'bg-light-on-primary text-light-primary'
                            : 'bg-light-surface-container text-light-on-surface-variant'
                        }`}
                      >
                        {s.num}
                      </span>
                      <div className="flex flex-col">
                        <span className="font-label text-label-lg">{s.title}</span>
                        <span
                          className={`font-body text-body-sm ${
                            active ? 'opacity-90' : 'text-light-on-surface-variant'
                          }`}
                        >
                          {s.desc}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="p-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[20px] text-light-secondary" aria-hidden="true">
              devices
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Synced across VibeLedger Web &amp; Mobile App
            </span>
          </div>
        </aside>

        {/* Right Panel: Active Step Form */}
        <div className="col-span-12 md:col-span-7 p-gutter-lg md:p-gutter-xl flex flex-col justify-center">
          {/* STEP 1 */}
          {step === 1 && (
            <section aria-label="Register email and mobile" className="flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-body text-body-sm text-light-secondary">Step 1 of 3</span>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Register your email ID &amp; mobile number
                </h2>
              </div>

              <form onSubmit={handleStep1Submit} className="flex flex-col gap-gutter-md">
                <div className="flex flex-col gap-1">
                  <label htmlFor="w-name" className="font-label text-label-lg text-light-on-surface">
                    Full name
                  </label>
                  <input
                    id="w-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="w-email" className="font-label text-label-lg text-light-on-surface">
                    Email ID
                  </label>
                  <input
                    id="w-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="w-mobile" className="font-label text-label-lg text-light-on-surface">
                    Mobile number
                  </label>
                  <input
                    id="w-mobile"
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="w-age-group"
                    className="font-label text-label-lg text-light-on-surface"
                  >
                    Age category
                  </label>
                  <select
                    id="w-age-group"
                    value={ageGroup}
                    onChange={(e) => setAgeGroup(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  >
                    <option value="Gen Z (18–26)">Gen Z (18–26)</option>
                    <option value="Adult (27–59)">Adult (27–59)</option>
                    <option value="Senior (60+)">Senior (60+)</option>
                    <option value="Teen (13–17)">Teen (13–17)</option>
                  </select>
                </div>

                <div className="p-gutter-sm rounded-sm bg-light-surface-container-low border border-light-outline-variant flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-[18px] text-income" aria-hidden="true">
                    lock
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Protected by 2-factor Email + SMS OTP &amp; 256-bit TLS encryption
                  </span>
                </div>

                <button
                  type="submit"
                  className="mt-2 w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-3 rounded bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-secondary hover:border-light-secondary font-label text-label-lg transition-colors cursor-pointer"
                >
                  <span>Send OTP codes</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </form>
            </section>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <section aria-label="Confirm OTP codes" className="flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-body text-body-sm text-light-secondary">Step 2 of 3</span>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Verify security &amp; OTP codes
                </h2>
              </div>

              <form onSubmit={handleStep2Submit} className="flex flex-col gap-gutter-md">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <label
                      htmlFor="w-email-otp"
                      className="font-label text-label-lg text-light-on-surface"
                    >
                      Email OTP
                    </label>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {email}
                    </span>
                  </div>
                  <input
                    id="w-email-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={emailOtp}
                    onChange={(e) => setEmailOtp(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-sm border border-light-outline-variant bg-light-surface-container-low font-mono text-mono-md text-light-on-surface tracking-widest text-center focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <label
                      htmlFor="w-mobile-otp"
                      className="font-label text-label-lg text-light-on-surface"
                    >
                      Mobile SMS OTP
                    </label>
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      {mobile}
                    </span>
                  </div>
                  <input
                    id="w-mobile-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={mobileOtp}
                    onChange={(e) => setMobileOtp(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-sm border border-light-outline-variant bg-light-surface-container-low font-mono text-mono-md text-light-on-surface tracking-widest text-center focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div className="p-gutter-sm rounded-sm bg-income-container text-on-income-container border border-income flex items-center justify-between gap-gutter-sm flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      verified_user
                    </span>
                    <span className="font-label text-label-lg">Security checks active</span>
                  </div>
                  <span className="font-body text-body-sm">
                    256-bit TLS · Dual OTP 2FA · Passkey ready
                  </span>
                </div>

                <div className="flex items-center justify-between gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="font-label text-label-lg text-light-secondary hover:text-light-primary cursor-pointer"
                  >
                    Edit email or mobile
                  </button>
                  {resendSeconds > 0 ? (
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      Resend in 0:{String(resendSeconds).padStart(2, '0')}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setResendSeconds(28)}
                      className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                    >
                      Resend OTP codes
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  className="mt-2 w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-3 rounded bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-secondary hover:border-light-secondary font-label text-label-lg transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    verified_user
                  </span>
                  <span>Verify security &amp; continue</span>
                </button>
              </form>
            </section>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <section aria-label="Link family member code" className="flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-body text-body-sm text-light-secondary">Step 3 of 3</span>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Map your family member code
                </h2>
              </div>

              <div
                className="grid grid-cols-2 p-1 rounded bg-light-surface-container-low border border-light-outline-variant gap-1"
                role="tablist"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={familyTab === 'join'}
                  onClick={() => setFamilyTab('join')}
                  className={`py-2 px-3 rounded-sm font-label text-label-lg transition-colors cursor-pointer ${
                    familyTab === 'join'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-transparent text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  Join existing family
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={familyTab === 'create'}
                  onClick={() => setFamilyTab('create')}
                  className={`py-2 px-3 rounded-sm font-label text-label-lg transition-colors cursor-pointer ${
                    familyTab === 'create'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-transparent text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  Create new family
                </button>
              </div>

              {familyTab === 'join' ? (
                <div className="flex flex-col gap-gutter-md">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="w-fam-code"
                        className="font-label text-label-lg text-light-on-surface"
                      >
                        Family member code
                      </label>
                      <input
                        id="w-fam-code"
                        type="text"
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value)}
                        placeholder="FAM-XXXX"
                        className="w-full px-3 py-2.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md text-light-primary uppercase focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="w-role"
                        className="font-label text-label-lg text-light-on-surface"
                      >
                        Household role
                      </label>
                      <select
                        id="w-role"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                      >
                        <option value="Spouse / Partner">Spouse / Partner</option>
                        <option value="Parent">Parent</option>
                        <option value="Child">Child</option>
                        <option value="Roommate">Roommate</option>
                      </select>
                    </div>
                  </div>

                  <div className="p-gutter-sm rounded-sm bg-income-container text-on-income-container border border-income flex items-center gap-gutter-sm">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      group
                    </span>
                    <span className="font-body text-body-md">
                      {household.name} matched · 4 members linked (Maya, Chloe, Arthur, Liam)
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleFinishLink('join')}
                    className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-3 rounded bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-secondary hover:border-light-secondary font-label text-label-lg transition-colors cursor-pointer"
                  >
                    <span>Link &amp; open web dashboard</span>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-gutter-md">
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="w-new-house"
                      className="font-label text-label-lg text-light-on-surface"
                    >
                      Household name
                    </label>
                    <input
                      id="w-new-house"
                      type="text"
                      value={newHouseName}
                      onChange={(e) => setNewHouseName(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </div>

                  <div className="p-gutter-sm rounded-sm bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                    <div className="flex flex-col">
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        Shareable family code
                      </span>
                      <span className="font-mono text-mono-md text-light-primary">
                        {newShareCode}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyNew}
                      className="px-3 py-1.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container font-label text-label-lg text-light-on-surface cursor-pointer"
                    >
                      {copiedNew ? 'Copied!' : 'Copy code'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleFinishLink('create')}
                    className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-3 rounded bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-secondary hover:border-light-secondary font-label text-label-lg transition-colors cursor-pointer"
                  >
                    <span>Create &amp; open web dashboard</span>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                </div>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
