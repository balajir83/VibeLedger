export type AppTab = 'dashboard' | 'daily' | 'reports' | 'family' | 'security';
export type ViewMode = 'app' | 'splash' | 'onboarding';
export type DashboardScope = 'family' | 'personal';
export type ReportPeriod = 'dec' | 'nov' | 'q4';
export type EntryType = 'expense' | 'income';

export interface LedgerEntry {
  id: string;
  title: string;
  category: string;
  member: string; // firstName e.g. 'Maya', 'Chloe', 'Arthur', 'Liam', or 'Shared Household'
  time: string;
  date: string; // YYYY-MM-DD
  month: string; // e.g. 'Dec 2026'
  amount: number; // positive = income, negative = expense
  icon: string;
  note?: string;
}

export interface CategoryBudget {
  name: string;
  spent: number;
  budget: number;
  icon: string;
}

export interface FamilyMember {
  id: string;
  firstName: string;
  initials: string;
  name: string;
  ageGroup: string;
  shortAgeLabel: string;
  role: string;
  contact: string;
  included: boolean;
  status: 'Security Verified' | 'Pending OTP';
  budgetCap: number;
  topCategory: string;
  periods: {
    dec: { income: number; expenses: number; topCat: string };
    nov: { income: number; expenses: number; topCat: string };
    oct: { income: number; expenses: number; topCat: string };
  };
}

export interface VerifiedDevice {
  id: string;
  name: string;
  platform: string;
  location: string;
  icon: string;
  isCurrent: boolean;
  signedOut: boolean;
}

export interface SecuritySettings {
  requireOtpNewDevice: boolean;
  passkeyBiometric: boolean;
  largeTxSmsAlert: boolean;
  requireAdminApproval: boolean;
  lastVerifiedLabel: string;
}

export interface HouseholdInfo {
  name: string;
  code: string;
  userName: string;
  userInitials: string;
  userEmail: string;
  userMobile: string;
  userAgeGroup: string;
}
