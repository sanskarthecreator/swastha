import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  History,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCcw,
  Repeat,
  Scan,
  Settings,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

import {
  AuditMode,
  ChronicCondition,
  LANGUAGE_OPTIONS,
  LanguageCode,
  ScanResult,
  UserProfile,
} from './types';
import {
  loadPreferences,
  loadResults,
  loadUser,
  savePreferences,
  saveResults,
  saveUser,
} from './utils/storage';
import { LoginView } from './components/LoginView';
import { OnboardingView } from './components/OnboardingView';
import { DashboardView } from './components/DashboardView';
import { ScannerView } from './components/ScannerView';
import { ResultView } from './components/ResultView';
import { SafeSwapsView } from './components/SafeSwapsView';
import { HistoryView } from './components/HistoryView';
import { SettingsView } from './components/SettingsView';
import { getUiStrings } from './utils/i18n';

type AppView =
  | 'login'
  | 'onboarding'
  | 'dashboard'
  | 'scanner'
  | 'result'
  | 'swaps'
  | 'history'
  | 'settings';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[320px] flex flex-col items-center justify-center p-8 text-center bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B]">
          <AlertCircle className="w-8 h-8 text-[#DC2626] mb-3" />
          <h2 className="text-xl font-bold text-[#0F172A] dark:text-white">
            Something went wrong
          </h2>
          <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-1 mb-6 max-w-md">
            Reload the page to continue. Your profile and scan history are saved.
          </p>
          <Button
            onClick={() => window.location.reload()}
            className="bg-[#0D9488] hover:bg-[#0F766E] text-white h-10 px-6 rounded-lg font-semibold"
          >
            <RefreshCcw className="mr-2 w-4 h-4" /> Reload
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  const savedUser = loadUser();
  const savedPrefs = loadPreferences();

  const [user, setUser] = useState<UserProfile | null>(savedUser);
  const [view, setView] = useState<AppView>(
    savedUser ? (savedUser.conditions.length > 0 ? 'dashboard' : 'onboarding') : 'login'
  );
  const [results, setResults] = useState<ScanResult[]>(() => loadResults());
  const [currentResult, setCurrentResult] = useState<ScanResult | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [lang, setLang] = useState<LanguageCode>(savedPrefs.lang);
  const [darkMode, setDarkMode] = useState<boolean>(savedPrefs.darkMode);
  const [defaultAuditMode, setDefaultAuditMode] = useState<AuditMode>(savedPrefs.defaultAuditMode);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    savePreferences({ lang, darkMode, defaultAuditMode });
  }, [lang, darkMode, defaultAuditMode]);

  useEffect(() => {
    saveUser(user);
  }, [user]);

  useEffect(() => {
    saveResults(results);
  }, [results]);

  const handleLogin = (email: string, providedName?: string) => {
    const derivedName =
      providedName ||
      email
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase()) ||
      'Guest';

    const existing = loadUser();
    if (existing && existing.email === email && existing.conditions.length > 0) {
      setUser({ ...existing, name: providedName || existing.name });
      setView('dashboard');
    } else {
      setUser({ name: derivedName, email, conditions: [] });
      setView('onboarding');
    }
  };

  const handleOnboarding = (conditions: ChronicCondition[]) => {
    if (user) {
      setUser({ ...user, conditions });
      setView('dashboard');
    }
  };

  const handleScanResult = (result: ScanResult) => {
    setResults((prev) => [result, ...prev]);
    setCurrentResult(result);
    setView('result');
  };

  const handleUpdateResult = (updated: ScanResult) => {
    setCurrentResult(updated);
    setResults((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  const handleDeleteResult = (id: string) => {
    setResults((prev) => prev.filter((r) => r.id !== id));
    if (currentResult?.id === id) {
      setCurrentResult(null);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentResult(null);
    setView('login');
  };

  if (view === 'login') {
    return <LoginView onLogin={handleLogin} />;
  }

  if (view === 'onboarding') {
    return (
      <OnboardingView
        initialConditions={user?.conditions || []}
        onComplete={handleOnboarding}
      />
    );
  }

  const t = getUiStrings(lang);
  const currentLangOption =
    LANGUAGE_OPTIONS.find((l) => l.code === lang) || LANGUAGE_OPTIONS[0];

  const NavItem = ({
    icon: Icon,
    label,
    target,
    active,
  }: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    target: AppView;
    active: boolean;
  }) => {
    return (
      <button
        type="button"
        aria-current={active ? 'page' : undefined}
        onClick={() => {
          setView(target);
          setIsSidebarOpen(false);
        }}
        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
          active
            ? 'bg-[#F0FDFA] dark:bg-[#134E4A]/50 text-[#0F766E] dark:text-[#5EEAD4]'
            : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]'
        }`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span>{label}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-[228px] bg-white dark:bg-[#111827] border-r border-[#E2E8F0] dark:border-[#1E293B] p-5 space-y-6 shrink-0">
        <button
          type="button"
          onClick={() => setView('dashboard')}
          className="flex items-center gap-2.5 text-[#0D9488] font-bold text-xl px-2 text-left"
        >
          <div className="w-8 h-8 bg-[#0D9488] rounded-lg flex items-center justify-center text-white text-sm">
            S
          </div>
          Swastha
        </button>

        <nav className="flex-1 space-y-1" aria-label="Main navigation">
          <NavItem
            icon={LayoutDashboard}
            label={t.navHome}
            target="dashboard"
            active={view === 'dashboard'}
          />
          <NavItem
            icon={Scan}
            label={t.navScan}
            target="scanner"
            active={view === 'scanner' || view === 'result'}
          />
          <NavItem
            icon={Repeat}
            label={t.navSwaps}
            target="swaps"
            active={view === 'swaps'}
          />
          <NavItem
            icon={History}
            label={t.navHistory}
            target="history"
            active={view === 'history'}
          />
          <NavItem
            icon={Settings}
            label={t.navSettings}
            target="settings"
            active={view === 'settings'}
          />
        </nav>

        <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#1E293B]">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold text-[#DC2626] hover:bg-[#FEF2F2] dark:hover:bg-[#7F1D1D]/30 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white dark:bg-[#111827] border-b border-[#E2E8F0] dark:border-[#1E293B] h-14 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-20">
          <div className="flex items-center gap-2 lg:hidden">
            <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Open navigation menu"
                    className="text-[#475569] dark:text-[#94A3B8]"
                  >
                    <Menu className="w-5 h-5" />
                  </Button>
                }
              />
              <SheetContent
                side="left"
                className="w-[240px] p-5 bg-white dark:bg-[#111827] border-r dark:border-[#1E293B]"
              >
                <div className="space-y-6">
                  <div className="flex items-center gap-2 text-[#0D9488] font-bold text-xl">
                    <div className="w-7 h-7 bg-[#0D9488] rounded-lg flex items-center justify-center text-white text-sm">
                      S
                    </div>
                    Swastha
                  </div>
                  <nav className="space-y-1" aria-label="Mobile navigation">
                    <NavItem
                      icon={LayoutDashboard}
                      label={t.navHome}
                      target="dashboard"
                      active={view === 'dashboard'}
                    />
                    <NavItem
                      icon={Scan}
                      label={t.navScan}
                      target="scanner"
                      active={view === 'scanner' || view === 'result'}
                    />
                    <NavItem
                      icon={Repeat}
                      label={t.navSwaps}
                      target="swaps"
                      active={view === 'swaps'}
                    />
                    <NavItem
                      icon={History}
                      label={t.navHistory}
                      target="history"
                      active={view === 'history'}
                    />
                    <NavItem
                      icon={Settings}
                      label={t.navSettings}
                      target="settings"
                      active={view === 'settings'}
                    />
                  </nav>
                  <Separator className="bg-[#E2E8F0] dark:bg-[#1E293B]" />
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-[#DC2626] hover:bg-[#FEF2F2] dark:hover:bg-[#7F1D1D]/30"
                    onClick={handleLogout}
                  >
                    <LogOut className="mr-2 w-4 h-4" /> {t.signOut}
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
            <span className="font-bold text-lg text-[#0D9488]">Swastha</span>
          </div>

          <div className="hidden lg:block" />

          <div className="flex items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    aria-label="Change language"
                    className="flex items-center gap-1.5 text-[#475569] dark:text-[#94A3B8] font-semibold text-xs hover:text-[#0F172A] dark:hover:text-white h-9"
                  >
                    <Languages className="w-4 h-4 text-[#0D9488]" />
                    <span>{currentLangOption.nativeLabel}</span>
                  </Button>
                }
              />
              <DropdownMenuContent
                align="end"
                className="rounded-xl border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111827] max-h-[340px] overflow-auto"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <DropdownMenuItem
                    key={opt.code}
                    onClick={() => setLang(opt.code)}
                    className={`font-medium dark:text-white dark:hover:bg-[#1E293B] ${
                      lang === opt.code ? 'text-[#0D9488] dark:text-[#5EEAD4] font-semibold' : ''
                    }`}
                  >
                    {opt.nativeLabel} {opt.code !== 'EN' ? `(${opt.englishName})` : ''}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 p-5 md:p-8 overflow-auto">
          <ErrorBoundary>
            {view === 'dashboard' && user && (
              <DashboardView
                user={user}
                results={results}
                lang={lang}
                onScan={() => setView('scanner')}
                onOpenSwaps={() => setView('swaps')}
                onEditConditions={() => setView('onboarding')}
                onViewResult={(r) => {
                  setCurrentResult(r);
                  setView('result');
                }}
                onViewHistory={() => setView('history')}
              />
            )}

            {view === 'scanner' && user && (
              <ScannerView
                conditions={user.conditions}
                lang={lang}
                defaultAuditMode={defaultAuditMode}
                onResult={handleScanResult}
                onBack={() => setView('dashboard')}
              />
            )}

            {view === 'result' &&
              (currentResult ? (
                <ResultView
                  result={currentResult}
                  lang={lang}
                  onBack={() => setView('dashboard')}
                  onUpdateResult={handleUpdateResult}
                />
              ) : (
                <div className="py-20 text-center space-y-4">
                  <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
                    {t.noScanSelected}
                  </p>
                  <Button
                    onClick={() => setView('dashboard')}
                    className="bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold rounded-lg"
                  >
                    {t.backToHome}
                  </Button>
                </div>
              ))}

            {view === 'swaps' && user && (
              <SafeSwapsView conditions={user.conditions} results={results} lang={lang} />
            )}

            {view === 'history' && (
              <HistoryView
                results={results}
                lang={lang}
                onSelectResult={(r) => {
                  setCurrentResult(r);
                  setView('result');
                }}
                onDeleteResult={handleDeleteResult}
              />
            )}

            {view === 'settings' && user && (
              <SettingsView
                user={user}
                lang={lang}
                darkMode={darkMode}
                defaultAuditMode={defaultAuditMode}
                onToggleDarkMode={() => setDarkMode((prev) => !prev)}
                onChangeDefaultAuditMode={setDefaultAuditMode}
                onUpdateUser={setUser}
                onEditConditions={() => setView('onboarding')}
              />
            )}
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
