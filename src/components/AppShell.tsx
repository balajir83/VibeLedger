import React, { useState } from 'react';
import { useLedger } from '../context/LedgerContext';
import { AppTab } from '../types/ledger';
import { BrandMark } from './BrandMark';

interface NavItem {
  id: AppTab;
  label: string;
  mobileLabel: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Dashboard', icon: 'dashboard' },
  { id: 'daily', label: 'Daily ledger', mobileLabel: 'Daily log', icon: 'receipt_long' },
  { id: 'reports', label: 'Reports', mobileLabel: 'Reports', icon: 'bar_chart' },
  { id: 'family', label: 'Family members', mobileLabel: 'Family', icon: 'group' },
  { id: 'security', label: 'OTP & login', mobileLabel: 'Account', icon: 'verified_user' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { activeTab, setActiveTab, household } = useLedger();
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(household.code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col md:flex-row">
      {/* Persistent Left Sidebar (Desktop) */}
      <aside className="hidden md:flex w-64 shrink-0 min-h-screen bg-light-surface-container-low border-r border-light-outline-variant p-gutter-md flex-col justify-between gap-gutter-lg sticky top-0 h-screen">
        <div className="flex flex-col gap-gutter-lg">
          {/* Brand & Family Code */}
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <BrandMark className="w-8 h-8" />
              <span className="font-headline text-headline-md text-light-primary whitespace-nowrap">
                VibeLedger
              </span>
            </div>

            <div className="p-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-between gap-gutter-xs">
              <div className="flex flex-col min-w-0">
                <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                  {household.name}
                </span>
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  {household.code}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="px-2 py-1 rounded-sm bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container font-body text-body-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Primary Navigation */}
          <nav aria-label="Primary navigation">
            <ul className="flex flex-col gap-gutter-xs">
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full flex items-center gap-gutter-sm px-3 py-2.5 rounded transition-colors whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-light-primary text-light-on-primary font-label text-label-lg'
                          : 'text-light-on-surface hover:bg-light-surface-container font-body text-body-md'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[20px] ${
                          isActive ? 'material-symbols-filled' : 'text-light-secondary'
                        }`}
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* Verified Login Identity */}
        <button
          type="button"
          onClick={() => setActiveTab('security')}
          className="p-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container flex items-center gap-gutter-sm text-left transition-colors cursor-pointer"
        >
          <div className="w-9 h-9 shrink-0 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-label text-label-lg">
            {household.userInitials}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-lg text-light-on-surface truncate">
              {household.userName}
            </span>
            <span className="font-body text-body-sm text-income truncate">
              Security verified · 2FA
            </span>
          </div>
        </button>
      </aside>

      {/* Main Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col pb-16 md:pb-0">{children}</div>

      {/* Mobile Bottom App Shell Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-light-surface-container-lowest border-t border-light-outline-variant"
      >
        <ul className="grid grid-cols-5">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex flex-col items-center justify-center py-2 gap-0.5 border-t-2 transition-colors ${
                    isActive
                      ? 'text-light-primary border-light-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface border-transparent'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[20px] ${
                      isActive ? 'material-symbols-filled' : ''
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="font-body text-[11px] leading-tight whitespace-nowrap">
                    {item.mobileLabel}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
