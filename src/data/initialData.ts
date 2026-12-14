import {
  CategoryBudget,
  FamilyMember,
  HouseholdInfo,
  LedgerEntry,
  SecuritySettings,
  VerifiedDevice,
} from '../types/ledger';

export const VIBELEDGER_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDOE48A7yc_WPHi8pAtV6za6rNB0yznNvr62HsOi_T0X-PszLAxIJt8FVj_QuOps-2XYGRp9NlNdHdbz4NQF28H6DmEhZfBuNcWuWM2mgPvLhxsjRzAuqT1SmjPWZEXYLyKi0YK6Oim0QJqVXvuJGRbXIiv-tcLQKE2CS-TDYBIEjy53RR1YPmUHfgVfU84yBU531TD54smY0sHfPrp1XpCFzrwDd6DW9DEotlnFb9MdgCa6kI4_y-295boD_M';

export const MONTHS = ['Oct 2026', 'Nov 2026', 'Dec 2026', 'Jan 2027'] as const;

export const EXPENSE_CATEGORIES: Array<{ name: string; icon: string }> = [
  { name: 'Groceries', icon: 'shopping_bag' },
  { name: 'Housing', icon: 'home' },
  { name: 'Utilities', icon: 'bolt' },
  { name: 'Dining', icon: 'restaurant' },
  { name: 'Transport', icon: 'directions_transit' },
  { name: 'Healthcare', icon: 'medical_services' },
  { name: 'Shopping', icon: 'local_mall' },
  { name: 'Entertainment', icon: 'movie' },
];

export const INCOME_CATEGORIES: Array<{ name: string; icon: string }> = [
  { name: 'Salary', icon: 'payments' },
  { name: 'Freelance', icon: 'work' },
  { name: 'Dividends', icon: 'trending_up' },
  { name: 'Rental', icon: 'apartment' },
  { name: 'Gift', icon: 'redeem' },
  { name: 'Refund', icon: 'replay' },
];

export const CATEGORY_ICON_MAP: Record<string, string> = {
  Groceries: 'shopping_bag',
  Housing: 'home',
  Utilities: 'bolt',
  Dining: 'restaurant',
  Transport: 'directions_transit',
  Healthcare: 'medical_services',
  Shopping: 'local_mall',
  Entertainment: 'movie',
  Salary: 'payments',
  Freelance: 'work',
  Dividends: 'trending_up',
  Rental: 'apartment',
  Gift: 'redeem',
  Refund: 'replay',
};

export const INITIAL_HOUSEHOLD: HouseholdInfo = {
  name: 'Hayes Household',
  code: 'FAM-3104',
  userName: 'Maya Hayes',
  userInitials: 'MH',
  userEmail: 'maya.hayes@gmail.com',
  userMobile: '+1 (415) 555-0194',
  userAgeGroup: 'Adult (27–59)',
};

export const INITIAL_MEMBERS: FamilyMember[] = [
  {
    id: 'Maya',
    firstName: 'Maya',
    initials: 'MH',
    name: 'Maya Hayes',
    ageGroup: 'Adult (34)',
    shortAgeLabel: 'Adult',
    role: 'Primary Admin · 2FA & OTP verified',
    contact: 'Email & Mobile OTP verified',
    included: true,
    status: 'Security Verified',
    budgetCap: 2400,
    topCategory: 'Housing ($1,450)',
    periods: {
      dec: { income: 4120, expenses: 2500, topCat: 'Housing ($1,450)' },
      nov: { income: 3900, expenses: 2620, topCat: 'Housing ($1,450)' },
      oct: { income: 3800, expenses: 2570, topCat: 'Housing ($1,450)' },
    },
  },
  {
    id: 'Chloe',
    firstName: 'Chloe',
    initials: 'CH',
    name: 'Chloe Hayes',
    ageGroup: 'Gen Z (21)',
    shortAgeLabel: 'Gen Z',
    role: 'Young Adult (21) · 2FA & OTP verified',
    contact: 'Email & Mobile OTP verified',
    included: true,
    status: 'Security Verified',
    budgetCap: 700,
    topCategory: 'Dining ($218)',
    periods: {
      dec: { income: 750, expenses: 629.5, topCat: 'Dining ($218)' },
      nov: { income: 680, expenses: 640, topCat: 'Dining ($245)' },
      oct: { income: 680, expenses: 620.5, topCat: 'Dining ($227)' },
    },
  },
  {
    id: 'Arthur',
    firstName: 'Arthur',
    initials: 'AH',
    name: 'Arthur Hayes',
    ageGroup: 'Senior (68)',
    shortAgeLabel: 'Senior',
    role: 'Parent (68) · 2FA & OTP verified',
    contact: 'Email & Mobile OTP verified',
    included: true,
    status: 'Security Verified',
    budgetCap: 1000,
    topCategory: 'Healthcare ($310)',
    periods: {
      dec: { income: 1850, expenses: 740, topCat: 'Healthcare ($310)' },
      nov: { income: 1850, expenses: 790, topCat: 'Healthcare ($340)' },
      oct: { income: 1850, expenses: 780, topCat: 'Healthcare ($330)' },
    },
  },
  {
    id: 'Liam',
    firstName: 'Liam',
    initials: 'LH',
    name: 'Liam Hayes',
    ageGroup: 'Adult (36)',
    shortAgeLabel: 'Adult',
    role: 'Spouse / Partner · 2FA & OTP verified',
    contact: 'Email & Mobile OTP verified',
    included: true,
    status: 'Security Verified',
    budgetCap: 2200,
    topCategory: 'Housing ($800)',
    periods: {
      dec: { income: 3580, expenses: 1840, topCat: 'Housing ($800)' },
      nov: { income: 3420, expenses: 1910, topCat: 'Housing ($800)' },
      oct: { income: 3350, expenses: 1930, topCat: 'Housing ($800)' },
    },
  },
];

export const INITIAL_CATEGORIES: CategoryBudget[] = [
  { name: 'Housing', spent: 2250, budget: 2250, icon: 'home' },
  { name: 'Groceries', spent: 642, budget: 800, icon: 'shopping_bag' },
  { name: 'Utilities', spent: 215, budget: 250, icon: 'bolt' },
  { name: 'Dining', spent: 318, budget: 400, icon: 'restaurant' },
  { name: 'Transport', spent: 184, budget: 250, icon: 'directions_transit' },
];

export const INITIAL_ENTRIES: LedgerEntry[] = [
  {
    id: 'e-1',
    title: "Trader Joe's Market",
    category: 'Groceries',
    member: 'Maya',
    time: 'Today, 9:40 AM',
    date: '2026-12-14',
    month: 'Dec 2026',
    amount: -84.2,
    icon: 'shopping_bag',
  },
  {
    id: 'e-2',
    title: 'Harbor Design Retainer',
    category: 'Salary',
    member: 'Maya',
    time: 'Today, 8:15 AM',
    date: '2026-12-14',
    month: 'Dec 2026',
    amount: 3200.0,
    icon: 'payments',
  },
  {
    id: 'e-3',
    title: 'Streaming & Cloud Split',
    category: 'Utilities',
    member: 'Chloe',
    time: 'Yesterday, 7:45 PM',
    date: '2026-12-13',
    month: 'Dec 2026',
    amount: -24.5,
    icon: 'bolt',
  },
  {
    id: 'e-4',
    title: 'Pharmacy & Wellness',
    category: 'Healthcare',
    member: 'Arthur',
    time: 'Yesterday, 3:20 PM',
    date: '2026-12-13',
    month: 'Dec 2026',
    amount: -58.0,
    icon: 'medical_services',
  },
  {
    id: 'e-5',
    title: 'City Water & Electric',
    category: 'Utilities',
    member: 'Liam',
    time: 'Dec 12, 6:10 PM',
    date: '2026-12-12',
    month: 'Dec 2026',
    amount: -142.8,
    icon: 'bolt',
  },
  {
    id: 'e-6',
    title: 'Oakwood Apartment Rent',
    category: 'Housing',
    member: 'Maya',
    time: 'Dec 1, 9:00 AM',
    date: '2026-12-01',
    month: 'Dec 2026',
    amount: -2250.0,
    icon: 'home',
  },
];

export const INITIAL_DEVICES: VerifiedDevice[] = [
  {
    id: 'dev-1',
    name: 'MacBook Pro · Web Software',
    platform: 'Desktop Browser',
    location: 'Current session · San Francisco, CA',
    icon: 'laptop_mac',
    isCurrent: true,
    signedOut: false,
  },
  {
    id: 'dev-2',
    name: 'iPhone 16 · Mobile App',
    platform: 'iOS App',
    location: 'Biometric + OTP verified · Today, 9:40 AM',
    icon: 'smartphone',
    isCurrent: false,
    signedOut: false,
  },
];

export const INITIAL_SECURITY: SecuritySettings = {
  requireOtpNewDevice: true,
  passkeyBiometric: true,
  largeTxSmsAlert: true,
  requireAdminApproval: true,
  lastVerifiedLabel:
    'Dual Email + SMS OTP 2FA Active · 256-bit TLS Encrypted · Verified Today, 8:10 AM',
};

export const MONTHLY_COMPARISON_BASELINE: Record<
  string,
  { income: number; expenses: number; label: string; deltaNet?: string }
> = {
  'Oct 2026': { income: 7640, expenses: 5310, label: 'Oct 2026' },
  'Nov 2026': { income: 7920, expenses: 5180, label: 'Nov 2026', deltaNet: '+17.6% net' },
  'Dec 2026': { income: 8450, expenses: 4969.5, label: 'Dec 2026 (Current)', deltaNet: '+27.0% net' },
  'Jan 2027': { income: 8450, expenses: 4410, label: 'Jan 2027 (Projected)' },
};

export const CATEGORY_VARIANCE_BASELINE = [
  { name: 'Housing', icon: 'home', nov: 2250, dec: 2250 },
  { name: 'Groceries', icon: 'shopping_bag', nov: 690, dec: 642 },
  { name: 'Dining', icon: 'restaurant', nov: 270, dec: 318 },
  { name: 'Utilities', icon: 'bolt', nov: 235, dec: 215 },
  { name: 'Transport', icon: 'directions_transit', nov: 210, dec: 184 },
  { name: 'Healthcare', icon: 'medical_services', nov: 340, dec: 310 },
];
