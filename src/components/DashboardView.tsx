import React from 'react';
import { ArrowRight, Camera, ChevronRight, Repeat } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { LanguageCode, ScanResult, UserProfile } from '../types';
import { getUiStrings } from '../utils/i18n';

interface DashboardViewProps {
  user: UserProfile;
  results: ScanResult[];
  lang: LanguageCode;
  onScan: () => void;
  onOpenSwaps: () => void;
  onEditConditions: () => void;
  onViewResult: (r: ScanResult) => void;
  onViewHistory: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  results,
  lang,
  onScan,
  onOpenSwaps,
  onEditConditions,
  onViewResult,
  onViewHistory,
}) => {
  const t = getUiStrings(lang);

  const safeCount = results.filter((r) => r.rating === 'green').length;
  const cautionCount = results.filter((r) => r.rating === 'yellow').length;
  const avoidCount = results.filter((r) => r.rating === 'red').length;

  const getBadgeStyle = (rating: string) => {
    if (rating === 'green') {
      return 'bg-[#F0FDFA] dark:bg-[#134E4A]/50 text-[#0F766E] dark:text-[#5EEAD4]';
    }
    if (rating === 'yellow') {
      return 'bg-[#FFFBEB] dark:bg-[#78350F]/40 text-[#B45309] dark:text-[#FCD34D]';
    }
    return 'bg-[#FEF2F2] dark:bg-[#7F1D1D]/40 text-[#B91C1C] dark:text-[#FCA5A5]';
  };

  const getRatingLabel = (rating: string) => {
    if (rating === 'green') return t.safe;
    if (rating === 'yellow') return t.caution;
    return t.avoid;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-bold text-[#0F172A] dark:text-white tracking-tight">
            {t.hiGreeting}, {user.name.split(' ')[0]}
          </h1>
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {user.conditions.map((c) => (
              <span
                key={c}
                className="px-2.5 py-0.5 rounded-md bg-[#F0FDFA] dark:bg-[#134E4A]/50 text-[#0F766E] dark:text-[#5EEAD4] text-xs font-medium"
              >
                {c}
              </span>
            ))}
            <button
              type="button"
              onClick={onEditConditions}
              className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#0D9488] underline ml-1"
            >
              {t.edit}
            </button>
          </div>
        </div>

        <Button
          variant="outline"
          onClick={onOpenSwaps}
          className="rounded-lg border-[#CBD5E1] dark:border-[#334155] text-sm font-semibold self-start sm:self-auto h-10"
        >
          <Repeat className="w-4 h-4 mr-2 text-[#0D9488]" /> {t.findSafeSwapsBtn}
        </Button>
      </div>

      <Card className="border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl bg-white dark:bg-[#111827] shadow-sm">
        <CardContent className="p-6 md:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold text-[#0F172A] dark:text-white">
              {t.checkFoodLabelTitle}
            </h2>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8] max-w-md">
              {t.checkFoodLabelDesc}
            </p>
          </div>
          <Button
            onClick={onScan}
            className="bg-[#0D9488] hover:bg-[#0F766E] text-white h-12 px-6 rounded-xl font-semibold text-sm shrink-0 w-full sm:w-auto"
          >
            <Camera className="w-4 h-4 mr-2" /> {t.scanLabelBtn} <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </CardContent>
      </Card>

      {results.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl p-4">
            <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">{t.safe}</p>
            <p className="text-2xl font-bold text-[#0D9488] mt-0.5">{safeCount}</p>
          </div>
          <div className="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl p-4">
            <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">{t.caution}</p>
            <p className="text-2xl font-bold text-[#D97706] mt-0.5">{cautionCount}</p>
          </div>
          <div className="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl p-4">
            <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">{t.avoid}</p>
            <p className="text-2xl font-bold text-[#DC2626] mt-0.5">{avoidCount}</p>
          </div>
        </div>
      )}

      <section className="space-y-3" aria-label={t.recentScans}>
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0F172A] dark:text-white">{t.recentScans}</h2>
          {results.length > 0 && (
            <button
              type="button"
              onClick={onViewHistory}
              className="text-sm font-semibold text-[#0D9488] hover:underline"
            >
              {t.viewAll} ({results.length})
            </button>
          )}
        </div>

        {results.length === 0 ? (
          <Card className="border-[#E2E8F0] dark:border-[#1E293B] rounded-xl bg-white dark:bg-[#111827]">
            <CardContent className="p-8 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
              {t.noScansYet}
            </CardContent>
          </Card>
        ) : (
          <div className="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl divide-y divide-[#F1F5F9] dark:divide-[#1E293B] overflow-hidden">
            {results.slice(0, 5).map((result) => {
              const localized = result.translations?.[lang];
              const displayName = localized?.productName || result.productName;
              const displayWarning = localized?.warnings?.[0]?.name || result.warnings[0]?.name;
              const displaySummary = localized?.summary || result.summary;
              return (
                <button
                  key={result.id}
                  type="button"
                  onClick={() => onViewResult(result)}
                  className="w-full p-4 flex items-center justify-between gap-4 text-left hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/60 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-[#0F172A] dark:text-white truncate">
                      {displayName}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate mt-0.5">
                      {result.rating === 'green'
                        ? t.safeToConsumeShort
                        : displayWarning || displaySummary}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold ${getBadgeStyle(
                        result.rating
                      )}`}
                    >
                      {getRatingLabel(result.rating)}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
