import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  CATEGORY_ICON_MAP,
  INITIAL_CATEGORIES,
  INITIAL_DEVICES,
  INITIAL_ENTRIES,
  INITIAL_HOUSEHOLD,
  INITIAL_MEMBERS,
  INITIAL_SECURITY,
  MONTHS,
} from '../data/initialData';
import {
  AppTab,
  CategoryBudget,
  DashboardScope,
  FamilyMember,
  HouseholdInfo,
  LedgerEntry,
  SecuritySettings,
  VerifiedDevice,
  ViewMode,
} from '../types/ledger';

interface StoredState {
  household: HouseholdInfo;
  members: FamilyMember[];
  entries: LedgerEntry[];
  categories: CategoryBudget[];
  devices: VerifiedDevice[];
  security: SecuritySettings;
}

const STORAGE_KEY = 'vibeledger_state_v1';

interface NewEntryInput {
  type: 'expense' | 'income';
  title: string;
  amount: number;
  category: string;
  member: string;
  date?: string;
  note?: string;
}

interface InviteMemberInput {
  name: string;
  contact: string;
  role: string;
}

interface LedgerContextValue {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  onboardingInitialStep: number;
  openOnboarding: (step?: number) => void;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  scope: DashboardScope;
  setScope: (scope: DashboardScope) => void;
  monthIndex: number;
  currentMonth: string;
  prevMonth: () => void;
  nextMonth: () => void;
  household: HouseholdInfo;
  updateHousehold: (patch: Partial<HouseholdInfo>) => void;
  regenerateFamilyCode: () => string;
  members: FamilyMember[];
  toggleMemberIncluded: (id: string) => void;
  inviteMember: (input: InviteMemberInput) => void;
  updateBudgetCaps: (caps: Record<string, number>) => void;
  entries: LedgerEntry[];
  addEntry: (input: NewEntryInput) => LedgerEntry;
  deleteEntry: (id: string) => void;
  categories: CategoryBudget[];
  devices: VerifiedDevice[];
  signOutDevice: (id: string) => void;
  security: SecuritySettings;
  updateSecurity: (patch: Partial<SecuritySettings>) => void;
  runSecurityCheck: () => void;
  isLogModalOpen: boolean;
  setLogModalOpen: (open: boolean) => void;
  resetDemoData: () => void;
}

const LedgerContext = createContext<LedgerContextValue | null>(null);

function loadStoredState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredState>;
      if (parsed.household && parsed.members && parsed.entries) {
        return {
          household: parsed.household,
          members: parsed.members,
          entries: parsed.entries,
          categories: parsed.categories ?? INITIAL_CATEGORIES,
          devices: parsed.devices ?? INITIAL_DEVICES,
          security: parsed.security ?? INITIAL_SECURITY,
        };
      }
    }
  } catch {
    // Ignore invalid storage
  }
  return {
    household: INITIAL_HOUSEHOLD,
    members: INITIAL_MEMBERS,
    entries: INITIAL_ENTRIES,
    categories: INITIAL_CATEGORIES,
    devices: INITIAL_DEVICES,
    security: INITIAL_SECURITY,
  };
}

export function LedgerProvider({ children }: { children: React.ReactNode }) {
  const [initial] = useState<StoredState>(loadStoredState);
  const [viewMode, setViewMode] = useState<ViewMode>('app');
  const [onboardingInitialStep, setOnboardingInitialStep] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [scope, setScope] = useState<DashboardScope>('family');
  const [monthIndex, setMonthIndex] = useState<number>(2); // Dec 2026

  const [household, setHousehold] = useState<HouseholdInfo>(initial.household);
  const [members, setMembers] = useState<FamilyMember[]>(initial.members);
  const [entries, setEntries] = useState<LedgerEntry[]>(initial.entries);
  const [categories, setCategories] = useState<CategoryBudget[]>(initial.categories);
  const [devices, setDevices] = useState<VerifiedDevice[]>(initial.devices);
  const [security, setSecurity] = useState<SecuritySettings>(initial.security);
  const [isLogModalOpen, setLogModalOpen] = useState(false);

  useEffect(() => {
    try {
      const payload: StoredState = {
        household,
        members,
        entries,
        categories,
        devices,
        security,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [household, members, entries, categories, devices, security]);

  const currentMonth = MONTHS[monthIndex] ?? 'Dec 2026';

  const prevMonth = () => setMonthIndex((i) => (i - 1 + MONTHS.length) % MONTHS.length);
  const nextMonth = () => setMonthIndex((i) => (i + 1) % MONTHS.length);

  const openOnboarding = (step = 1) => {
    setOnboardingInitialStep(step);
    setViewMode('onboarding');
  };

  const updateHousehold = (patch: Partial<HouseholdInfo>) => {
    setHousehold((prev) => ({ ...prev, ...patch }));
  };

  const regenerateFamilyCode = () => {
    const nextCode = 'FAM-' + Math.floor(1000 + Math.random() * 9000);
    setHousehold((prev) => ({ ...prev, code: nextCode }));
    return nextCode;
  };

  const toggleMemberIncluded = (id: string) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, included: !m.included } : m))
    );
  };

  const inviteMember = ({ name, contact, role }: InviteMemberInput) => {
    const cleanName = name.trim();
    const parts = cleanName.split(/\s+/);
    const firstName = parts[0] || cleanName;
    const initials = ((parts[0]?.[0] || 'N') + (parts[1]?.[0] || '')).toUpperCase();
    const shortAgeLabel = role.includes('Gen Z')
      ? 'Gen Z'
      : role.includes('Senior')
        ? 'Senior'
        : role.includes('Teen')
          ? 'Teen'
          : 'Adult';

    const newMember: FamilyMember = {
      id: `${firstName}-${Date.now()}`,
      firstName,
      initials,
      name: cleanName,
      ageGroup: role.split('·')[0]?.trim() || shortAgeLabel,
      shortAgeLabel,
      role,
      contact: `${contact.trim()} · Invite sent`,
      included: true,
      status: 'Pending OTP',
      budgetCap: 1000,
      topCategory: 'No entries yet',
      periods: {
        dec: { income: 0, expenses: 0, topCat: '—' },
        nov: { income: 0, expenses: 0, topCat: '—' },
        oct: { income: 0, expenses: 0, topCat: '—' },
      },
    };
    setMembers((prev) => [...prev, newMember]);
  };

  const updateBudgetCaps = (caps: Record<string, number>) => {
    setMembers((prev) =>
      prev.map((m) => (caps[m.id] !== undefined ? { ...m, budgetCap: caps[m.id] } : m))
    );
  };

  const addEntry = (input: NewEntryInput): LedgerEntry => {
    const signedAmount =
      input.type === 'income' ? Math.abs(input.amount) : -Math.abs(input.amount);
    const cleanMember =
      input.member === 'Maya (You)'
        ? 'Maya'
        : input.member === 'Shared Household'
          ? 'Maya'
          : input.member;

    const entryDate = input.date || '2026-12-14';
    const newEntry: LedgerEntry = {
      id: 'e-' + Date.now(),
      title: input.title.trim(),
      category: input.category,
      member: cleanMember,
      time: 'Just now',
      date: entryDate,
      month: currentMonth,
      amount: signedAmount,
      icon: CATEGORY_ICON_MAP[input.category] || 'receipt_long',
      note: input.note?.trim() || undefined,
    };

    setEntries((prev) => [newEntry, ...prev]);

    if (signedAmount < 0) {
      setCategories((prev) => {
        const exists = prev.some((c) => c.name === input.category);
        if (!exists) return prev;
        return prev.map((c) =>
          c.name === input.category
            ? { ...c, spent: Number((c.spent + Math.abs(signedAmount)).toFixed(2)) }
            : c
        );
      });
    }

    return newEntry;
  };

  const deleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const signOutDevice = (id: string) => {
    setDevices((prev) =>
      prev.map((d) => (d.id === id ? { ...d, signedOut: true } : d))
    );
  };

  const updateSecurity = (patch: Partial<SecuritySettings>) => {
    setSecurity((prev) => ({ ...prev, ...patch }));
  };

  const runSecurityCheck = () => {
    setSecurity((prev) => ({
      ...prev,
      lastVerifiedLabel:
        'Dual Email + SMS OTP 2FA Active · 256-bit TLS Encrypted · Verified just now',
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setHousehold(INITIAL_HOUSEHOLD);
    setMembers(INITIAL_MEMBERS);
    setEntries(INITIAL_ENTRIES);
    setCategories(INITIAL_CATEGORIES);
    setDevices(INITIAL_DEVICES);
    setSecurity(INITIAL_SECURITY);
  };

  return (
    <LedgerContext.Provider
      value={{
        viewMode,
        setViewMode,
        onboardingInitialStep,
        openOnboarding,
        activeTab,
        setActiveTab,
        scope,
        setScope,
        monthIndex,
        currentMonth,
        prevMonth,
        nextMonth,
        household,
        updateHousehold,
        regenerateFamilyCode,
        members,
        toggleMemberIncluded,
        inviteMember,
        updateBudgetCaps,
        entries,
        addEntry,
        deleteEntry,
        categories,
        devices,
        signOutDevice,
        security,
        updateSecurity,
        runSecurityCheck,
        isLogModalOpen,
        setLogModalOpen,
        resetDemoData,
      }}
    >
      {children}
    </LedgerContext.Provider>
  );
}

export function useLedger() {
  const ctx = useContext(LedgerContext);
  if (!ctx) throw new Error('useLedger must be used inside LedgerProvider');
  return ctx;
}
