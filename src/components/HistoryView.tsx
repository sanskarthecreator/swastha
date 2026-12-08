import React, { useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { LanguageCode, ScanResult } from '../types';
import { downloadScanHistoryReport } from '../utils/quickCommerce';
import { getUiStrings } from '../utils/i18n';

interface HistoryViewProps {
  results: ScanResult[];
  lang: LanguageCode;
  onSelectResult: (result: ScanResult) => void;
  onDeleteResult: (id: string) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  results,
  lang,
  onSelectResult,
  onDeleteResult,
}) => {
  const t = getUiStrings(lang);
  const [search, setSearch] = useState('');
  const [filterRating, setFilterRating] = useState<'all' | 'green' | 'yellow' | 'red'>('all');

  const filtered = results.filter((r) => {
    const localized = r.translations?.[lang];
    const displayName = localized?.productName || r.productName;
    const displaySummary = localized?.summary || r.summary;
    const q = search.toLowerCase();
    const matchesSearch =
      displayName.toLowerCase().includes(q) ||
      displaySummary.toLowerCase().includes(q) ||
      r.productName.toLowerCase().includes(q) ||
      r.summary.toLowerCase().includes(q);
    const matchesRating = filterRating === 'all' || r.rating === filterRating;
    return matchesSearch && matchesRating;
  });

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
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-bold text-[#0F172A] dark:text-white tracking-tight">
            {t.historyTitle}
          </h1>
          <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
            {t.historyDesc}
          </p>
        </div>
        {results.length > 0 && (
          <Button
            variant="outline"
            onClick={() => downloadScanHistoryReport(results)}
            className="rounded-lg border-[#CBD5E1] dark:border-[#334155] text-xs font-semibold h-10 self-start sm:self-auto"
          >
            <Download className="w-4 h-4 mr-2" /> {t.exportReport}
          </Button>
        )}
      </div>

      {results.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex items-center bg-white dark:bg-[#111827] border border-[#CBD5E1] dark:border-[#334155] rounded-xl px-3.5 max-w-sm w-full">
            <Search className="w-4 h-4 text-[#64748B] mr-2 shrink-0" aria-hidden="true" />
            <label htmlFor="history-search" className="sr-only">
              {t.searchProducts}
            </label>
            <Input
              id="history-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchProducts}
              className="border-none shadow-none focus-visible:ring-0 bg-transparent h-10 text-sm"
            />
          </div>

          <div className="flex gap-1.5" role="group" aria-label={t.historyTitle}>
            {(['all', 'green', 'yellow', 'red'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                aria-pressed={filterRating === tier}
                onClick={() => setFilterRating(tier)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  filterRating === tier
                    ? 'bg-[#0D9488] text-white'
                    : 'bg-white dark:bg-[#111827] text-[#475569] dark:text-[#94A3B8] border border-[#E2E8F0] dark:border-[#334155]'
                }`}
              >
                {tier === 'all'
                  ? t.filterAll
                  : tier === 'green'
                  ? t.safe
                  : tier === 'yellow'
                  ? t.caution
                  : t.avoid}
              </button>
            ))}
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <Card className="border-[#E2E8F0] dark:border-[#1E293B] rounded-xl bg-white dark:bg-[#111827]">
          <CardContent className="p-10 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
            {results.length === 0 ? t.noHistorySaved : t.noHistoryMatch}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((r) => {
            const localized = r.translations?.[lang];
            const displayName = localized?.productName || r.productName;
            const displaySummary = localized?.summary || r.summary;
            return (
              <Card
                key={r.id}
                className="border-[#E2E8F0] dark:border-[#1E293B] rounded-xl overflow-hidden bg-white dark:bg-[#111827] flex flex-col justify-between"
              >
                <button
                  type="button"
                  onClick={() => onSelectResult(r)}
                  className="text-left block w-full flex-1 hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/40 transition-colors"
                >
                  {r.image ? (
                    <div className="aspect-[16/10] bg-[#F1F5F9] dark:bg-[#0B1120] overflow-hidden">
                      <img
                        src={r.image}
                        alt={displayName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : null}
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${getBadgeStyle(
                          r.rating
                        )}`}
                      >
                        {getRatingLabel(r.rating)}
                      </span>
                      <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                        {new Date(r.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-[#0F172A] dark:text-white line-clamp-1">
                      {displayName}
                    </h3>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] line-clamp-2">
                      {displaySummary}
                    </p>
                  </div>
                </button>

                <div className="px-4 py-2.5 border-t border-[#F1F5F9] dark:border-[#1E293B] flex justify-end">
                  <button
                    type="button"
                    onClick={() => onDeleteResult(r.id)}
                    aria-label={`${t.remove} ${displayName}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#DC2626] transition-colors py-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> {t.remove}
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
