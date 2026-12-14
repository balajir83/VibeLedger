import { AppShell } from './components/AppShell';
import { DailyEntryView } from './components/DailyEntryView';
import { DashboardView } from './components/DashboardView';
import { FamilyMembersView } from './components/FamilyMembersView';
import { LogEntryModal } from './components/LogEntryModal';
import { OtpOnboardingView } from './components/OtpOnboardingView';
import { ReportsView } from './components/ReportsView';
import { SecuritySettingsView } from './components/SecuritySettingsView';
import { SplashView } from './components/SplashView';
import { LedgerProvider, useLedger } from './context/LedgerContext';

function VibeLedgerApp() {
  const { viewMode, activeTab } = useLedger();

  if (viewMode === 'splash') {
    return <SplashView />;
  }

  if (viewMode === 'onboarding') {
    return <OtpOnboardingView />;
  }

  return (
    <AppShell>
      {activeTab === 'dashboard' && <DashboardView />}
      {activeTab === 'daily' && <DailyEntryView />}
      {activeTab === 'reports' && <ReportsView />}
      {activeTab === 'family' && <FamilyMembersView />}
      {activeTab === 'security' && <SecuritySettingsView />}
      <LogEntryModal />
    </AppShell>
  );
}

export default function App() {
  return (
    <LedgerProvider>
      <VibeLedgerApp />
    </LedgerProvider>
  );
}
