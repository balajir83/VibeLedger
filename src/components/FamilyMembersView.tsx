import React, { useState } from 'react';
import { useLedger } from '../context/LedgerContext';

function formatMoney(v: number) {
  return '$' + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function FamilyMembersView() {
  const {
    household,
    regenerateFamilyCode,
    members,
    toggleMemberIncluded,
    inviteMember,
  } = useLedger();

  const [copied, setCopied] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteContact, setInviteContact] = useState('');
  const [inviteRole, setInviteRole] = useState('Gen Z (18–26) · Young Adult');

  const includedCount = members.filter((m) => m.included).length;

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(household.code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleRegenerate = () => {
    regenerateFamilyCode();
    setCopied(false);
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !inviteContact.trim()) return;
    inviteMember({
      name: inviteName,
      contact: inviteContact,
      role: inviteRole,
    });
    setInviteName('');
    setInviteContact('');
    setInviteOpen(false);
  };

  return (
    <>
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-gutter-md md:px-gutter-lg py-gutter-sm md:py-gutter-md flex items-center justify-between gap-gutter-sm">
        <div className="flex flex-col">
          <h1 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
            Family members &amp; codes
          </h1>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            {household.name} · {members.length} linked
          </span>
        </div>

        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-secondary hover:border-light-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            person_add
          </span>
          <span className="font-label text-label-lg">Invite member</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-[1200px] w-full flex flex-col gap-section">
        {/* Family Member Code Card */}
        <section aria-label="Household family code">
          <article className="w-full p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs max-w-xl">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Family member code
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                Designed for every generation—from Gen Z to seniors. Share this code so members
                can link their OTP-verified login.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm shrink-0">
              <div className="p-gutter-sm px-gutter-md rounded-sm bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-gutter-md">
                <span className="font-display text-headline-lg-mobile text-light-primary tracking-wider">
                  {household.code}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-income-container text-on-income-container font-body text-body-sm whitespace-nowrap">
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    verified_user
                  </span>
                  <span>2FA Protected</span>
                </span>
              </div>

              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={handleRegenerate}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container font-label text-label-lg transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    refresh
                  </span>
                  <span>New code</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-secondary hover:border-light-secondary font-label text-label-lg transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    content_copy
                  </span>
                  <span>{copied ? 'Copied!' : 'Copy code'}</span>
                </button>
              </div>
            </div>
          </article>
        </section>

        {/* Linked Family Members List */}
        <section aria-label="Linked family members" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">Mapped members</h2>
            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              {includedCount} included in dashboard
            </span>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {members.map((m) => {
              const isVerified = m.status === 'Security Verified';
              return (
                <li
                  key={m.id}
                  className="p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      <div className="w-10 h-10 shrink-0 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-label text-label-lg">
                        {m.initials}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-label text-label-lg text-light-on-surface truncate">
                          {m.firstName === 'Maya' ? `${m.name} (You)` : m.name}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                          {m.ageGroup} · {m.role.split('·')[0].trim()}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded font-body text-body-sm whitespace-nowrap ${
                        isVerified
                          ? 'bg-income-container text-on-income-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
                    <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {m.contact}
                    </span>
                    <div className="shrink-0 flex items-center gap-gutter-sm tabular-nums">
                      <span className="font-body text-body-sm text-income">
                        +{formatMoney(m.periods.dec.income)}
                      </span>
                      <span className="font-body text-body-sm text-light-error">
                        -{formatMoney(m.periods.dec.expenses)}
                      </span>
                    </div>
                  </div>

                  <label className="flex items-center justify-between gap-gutter-sm pt-gutter-xs cursor-pointer">
                    <span className="font-body text-body-sm text-light-on-surface">
                      Include in consolidated dashboard
                    </span>
                    <input
                      type="checkbox"
                      checked={m.included}
                      onChange={() => toggleMemberIncluded(m.id)}
                      className="rounded-sm text-light-primary focus:ring-light-primary cursor-pointer"
                    />
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      </main>

      {/* Invite Family Member Modal */}
      {inviteOpen && (
        <div
          className="fixed inset-0 z-30 bg-light-inverse-surface/60 flex items-end sm:items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invite-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInviteOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2
                id="invite-modal-title"
                className="font-headline text-headline-md text-light-on-surface"
              >
                Invite family member
              </h2>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                aria-label="Close invite dialog"
                className="inline-flex items-center justify-center w-8 h-8 rounded bg-light-surface-container-low text-light-on-surface border border-light-outline-variant cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form onSubmit={handleInviteSubmit} className="flex flex-col gap-gutter-sm">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-light-on-surface">Member name</span>
                <input
                  type="text"
                  required
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="e.g. Noah Hayes"
                  className="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-light-on-surface">
                  Email ID or mobile number
                </span>
                <input
                  type="text"
                  required
                  value={inviteContact}
                  onChange={(e) => setInviteContact(e.target.value)}
                  placeholder="noah.hayes@gmail.com"
                  className="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-light-on-surface">
                  Age group &amp; role
                </span>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                >
                  <option value="Gen Z (18–26) · Young Adult">Gen Z (18–26) · Young Adult</option>
                  <option value="Adult (27–59) · Spouse / Partner">
                    Adult (27–59) · Spouse / Partner
                  </option>
                  <option value="Senior (60+) · Parent / Elder">Senior (60+) · Parent / Elder</option>
                  <option value="Teen (13–17) · Dependent">Teen (13–17) · Dependent</option>
                </select>
              </label>

              <button
                type="submit"
                className="mt-2 w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-secondary font-label text-label-lg cursor-pointer"
              >
                <span>Send family code invite</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
