import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { AuditMode, LanguageCode, UserProfile } from '../types';
import { getUiStrings } from '../utils/i18n';

interface SettingsViewProps {
  user: UserProfile;
  lang: LanguageCode;
  darkMode: boolean;
  defaultAuditMode: AuditMode;
  onToggleDarkMode: () => void;
  onChangeDefaultAuditMode: (mode: AuditMode) => void;
  onUpdateUser: (updated: UserProfile) => void;
  onEditConditions: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  user,
  lang,
  darkMode,
  defaultAuditMode,
  onToggleDarkMode,
  onChangeDefaultAuditMode,
  onUpdateUser,
  onEditConditions,
}) => {
  const t = getUiStrings(lang);
  const [name, setName] = useState(user.name);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({ ...user, name: name.trim() || user.name });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl md:text-3xl font-bold text-[#0F172A] dark:text-white tracking-tight">
          {t.settingsTitle}
        </h1>
        <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
          {t.settingsDesc}
        </p>
      </div>

      <Card className="border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl bg-white dark:bg-[#111827] shadow-xs">
        <CardContent className="p-6 space-y-6">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="settings-name" className="text-sm font-medium text-[#0F172A] dark:text-white">
                  {t.nameLabel}
                </label>
                <Input
                  id="settings-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-lg border-[#CBD5E1] dark:border-[#334155] dark:bg-[#0B1120] h-10"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="settings-email" className="text-sm font-medium text-[#0F172A] dark:text-white">
                  {t.emailLabel}
                </label>
                <Input
                  id="settings-email"
                  value={user.email}
                  disabled
                  className="rounded-lg border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-[#64748B] h-10"
                />
              </div>
            </div>

            <Button
              type="submit"
              className="bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-lg px-5 h-10 font-semibold text-sm"
            >
              {savedNotice ? (
                <>
                  <Check className="w-4 h-4 mr-1.5" /> {t.saved}
                </>
              ) : (
                t.saveName
              )}
            </Button>
          </form>

          <div className="pt-5 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#0F172A] dark:text-white">
                {t.conditionsHeading}
              </h2>
              <Button
                variant="outline"
                size="sm"
                onClick={onEditConditions}
                className="rounded-lg border-[#CBD5E1] dark:border-[#334155] text-xs font-semibold"
              >
                {t.editConditions}
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {user.conditions.map((c) => (
                <span
                  key={c}
                  className="px-2.5 py-1 rounded-md bg-[#F0FDFA] dark:bg-[#134E4A]/50 text-[#0F766E] dark:text-[#5EEAD4] text-xs font-medium"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
                  {t.defaultScanMode}
                </p>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  {t.defaultScanModeDesc}
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() =>
                  onChangeDefaultAuditMode(defaultAuditMode === 'deep' ? 'fast' : 'deep')
                }
                className="rounded-lg border-[#CBD5E1] dark:border-[#334155] text-xs font-semibold shrink-0 h-10"
              >
                {defaultAuditMode === 'deep' ? t.deepAuditMode : t.fastMode}
              </Button>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#0F172A] dark:text-white">{t.darkTheme}</p>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  {t.darkThemeDesc}
                </p>
              </div>
              <Button
                variant="outline"
                onClick={onToggleDarkMode}
                aria-pressed={darkMode}
                className="rounded-lg border-[#CBD5E1] dark:border-[#334155] text-xs font-semibold shrink-0 h-10"
              >
                {darkMode ? t.on : t.off}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
