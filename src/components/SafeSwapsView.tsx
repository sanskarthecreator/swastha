import React, { useState } from 'react';
import { ExternalLink, Loader2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  ChronicCondition,
  LANGUAGE_OPTIONS,
  LanguageCode,
  ScanResult,
  SwapFinderResult,
} from '../types';
import { findSafeSwaps } from '../services/gemini';
import { getQuickCommerceTarget } from '../utils/quickCommerce';
import { getUiStrings } from '../utils/i18n';

interface SafeSwapsViewProps {
  conditions: ChronicCondition[];
  results: ScanResult[];
  lang: LanguageCode;
}

const POPULAR_CRAVINGS = [
  'Instant Noodles',
  'Potato Chips',
  'Sweet Biscuits',
  'Packaged Juice',
  'Chocolate Drink',
];

export const SafeSwapsView: React.FC<SafeSwapsViewProps> = ({ conditions, results, lang }) => {
  const t = getUiStrings(lang);

  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [swapResult, setSwapResult] = useState<SwapFinderResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const languageName =
    LANGUAGE_OPTIONS.find((l) => l.code === lang)?.englishName || 'English';

  const handleSearch = async (term?: string) => {
    const target = (term ?? query).trim();
    if (!target || isSearching) return;
    setQuery(target);
    setIsSearching(true);
    setError(null);
    try {
      const data = await findSafeSwaps(target, conditions, languageName);
      setSwapResult(data);
    } catch (err) {
      console.error('Safe Swap Finder error:', err);
      setError('Could not load swaps right now. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const recentSwaps = results
    .flatMap((r) => {
      const localized = r.translations?.[lang];
      const alts = localized?.alternatives || r.alternatives || [];
      const fromProduct = localized?.productName || r.productName;
      return alts.map((alt) => ({
        fromProduct,
        ...alt,
      }));
    })
    .slice(0, 6);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl md:text-3xl font-bold text-[#0F172A] dark:text-white tracking-tight">
          {t.safeSwapsTitle}
        </h1>
        <p className="text-sm text-[#475569] dark:text-[#94A3B8]">{t.swapsPageDesc}</p>
      </div>

      {/* Search Card */}
      <Card className="border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl bg-white dark:bg-[#111827] shadow-xs">
        <CardContent className="p-5 md:p-6 space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="flex-1 flex items-center bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#CBD5E1] dark:border-[#334155] rounded-xl px-3.5">
              <Search className="w-4 h-4 text-[#64748B] mr-2 shrink-0" aria-hidden="true" />
              <label htmlFor="swap-search-input" className="sr-only">
                {t.findSwapsBtn}
              </label>
              <Input
                id="swap-search-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.swapsPlaceholder}
                className="border-none shadow-none focus-visible:ring-0 bg-transparent h-11 text-sm"
              />
            </div>
            <Button
              type="submit"
              disabled={!query.trim() || isSearching}
              className="bg-[#0D9488] hover:bg-[#0F766E] text-white h-11 px-6 rounded-xl font-semibold text-sm"
            >
              {isSearching ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> {t.searching}
                </>
              ) : (
                t.findSwapsBtn
              )}
            </Button>
          </form>

          <div className="flex flex-wrap gap-2">
            {POPULAR_CRAVINGS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleSearch(item)}
                className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#334155] text-xs font-medium text-[#475569] dark:text-[#CBD5E1] hover:border-[#0D9488] hover:text-[#0D9488] transition-colors"
              >
                {item}
              </button>
            ))}
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#DC2626]">
              {error}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Search Results */}
      {swapResult && (
        <div className="space-y-5">
          <div className="p-4 rounded-xl bg-[#F0FDFA] dark:bg-[#134E4A]/30 border border-[#0D9488]/20">
            <p className="text-sm font-medium text-[#0F172A] dark:text-white">
              {swapResult.whyToLimit}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {swapResult.swaps.map((alt, i) => {
              const target = getQuickCommerceTarget(alt.name, i);
              return (
                <Card
                  key={i}
                  className="border-[#E2E8F0] dark:border-[#1E293B] rounded-xl bg-white dark:bg-[#111827] flex flex-col"
                >
                  <CardContent className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <h3 className="font-bold text-base text-[#0F172A] dark:text-white">
                        {alt.name}
                      </h3>
                      <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                        {alt.reason}
                      </p>
                    </div>
                    <a
                      href={target.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120] hover:bg-[#0D9488] text-[#0F172A] dark:text-white hover:text-white border border-[#CBD5E1] dark:border-[#334155] hover:border-[#0D9488] rounded-lg h-10 text-xs font-semibold transition-colors"
                    >
                      {t.findOn} {target.platformName} <ExternalLink className="ml-1.5 w-3.5 h-3.5" />
                    </a>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Swaps Saved From Past Scans */}
      {recentSwaps.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
            {t.fromRecentScans}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentSwaps.map((item, idx) => {
              const target = getQuickCommerceTarget(item.name, idx);
              return (
                <Card
                  key={`${item.fromProduct}-${idx}`}
                  className="border-[#E2E8F0] dark:border-[#1E293B] rounded-xl bg-white dark:bg-[#111827]"
                >
                  <CardContent className="p-5 space-y-2.5">
                    <p className="text-[11px] font-semibold text-[#0D9488]">
                      {t.insteadOf} {item.fromProduct}
                    </p>
                    <h4 className="font-bold text-sm text-[#0F172A] dark:text-white">{item.name}</h4>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                      {item.reason}
                    </p>
                    <a
                      href={target.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120] hover:bg-[#0D9488] text-[#0F172A] dark:text-white hover:text-white border border-[#CBD5E1] dark:border-[#334155] rounded-lg h-9 text-xs font-semibold transition-colors"
                    >
                      {t.findOn} {target.platformName} <ExternalLink className="ml-1.5 w-3.5 h-3.5" />
                    </a>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
