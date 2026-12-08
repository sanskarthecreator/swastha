import React, { useState } from 'react';
import { Check, Plus, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ALL_CONDITIONS, ChronicCondition } from '../types';

interface OnboardingViewProps {
  initialConditions?: ChronicCondition[];
  onComplete: (conditions: ChronicCondition[]) => void;
}

const POPULAR_PICKS: ChronicCondition[] = [
  "Diabetes",
  "PCOS & Insulin Resistance",
  "Hypertension",
  "IBS & Gut Health",
  "High Cholesterol",
  "Lactose Intolerance",
  "Peanut Allergy",
  "Celiac Disease",
  "General Wellness",
];

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  initialConditions = [],
  onComplete,
}) => {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ChronicCondition[]>(initialConditions);
  const [showDropdown, setShowDropdown] = useState(false);

  const filtered = ALL_CONDITIONS.filter(
    (c) => c.toLowerCase().includes(search.toLowerCase()) && !selected.includes(c)
  );

  const toggleCondition = (c: ChronicCondition) => {
    if (selected.includes(c)) {
      setSelected(selected.filter((item) => item !== c));
    } else {
      setSelected([...selected, c]);
      setSearch('');
      setShowDropdown(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120] p-6">
      <div className="max-w-xl w-full space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Select your health profile
          </h1>
          <p className="text-[#475569] dark:text-[#94A3B8] text-base">
            Choose any conditions or allergies you want Swastha to check on food labels.
          </p>
        </div>

        {/* Selected Chips */}
        {selected.length > 0 && (
          <div className="flex flex-wrap gap-2 justify-center" aria-label="Selected conditions">
            {selected.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => toggleCondition(c)}
                aria-label={`Remove ${c}`}
                className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-[#0F766E] text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
              >
                {c} <X className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>
        )}

        {/* Search & Continue */}
        <div className="relative">
          <div className="flex gap-2 bg-white dark:bg-[#111827] border border-[#CBD5E1] dark:border-[#334155] rounded-xl p-2 shadow-sm">
            <div className="flex-1 flex items-center px-3">
              <Search className="w-4 h-4 text-[#64748B] mr-2 shrink-0" aria-hidden="true" />
              <label htmlFor="condition-search" className="sr-only">
                Search health conditions and allergies
              </label>
              <Input
                id="condition-search"
                className="border-none shadow-none focus-visible:ring-0 text-sm p-0 text-[#0F172A] dark:text-white bg-transparent h-10"
                placeholder="Search (e.g. Diabetes, PCOS, Peanut Allergy...)"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
              />
            </div>
            <Button
              onClick={() => selected.length > 0 && onComplete(selected)}
              disabled={selected.length === 0}
              className="bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-lg px-6 h-10 font-semibold disabled:opacity-50"
            >
              Continue
            </Button>
          </div>

          {showDropdown && search.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#334155] rounded-xl shadow-lg overflow-hidden z-30">
              {filtered.length > 0 ? (
                <div className="max-h-[260px] overflow-auto divide-y divide-[#F1F5F9] dark:divide-[#1E293B]">
                  {filtered.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className="w-full px-4 py-3 text-left text-sm font-medium hover:bg-[#F0FDFA] dark:hover:bg-[#134E4A]/40 hover:text-[#0D9488] text-[#0F172A] dark:text-white transition-colors flex items-center justify-between"
                      onClick={() => toggleCondition(c)}
                    >
                      <span>{c}</span>
                      <Check className="w-4 h-4 text-[#0D9488]" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-[#64748B] dark:text-[#94A3B8] text-sm text-center">
                  No matching conditions found.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Common Conditions */}
        <div className="space-y-2.5 pt-2">
          <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] text-center">
            Common choices
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {POPULAR_PICKS.filter((c) => !selected.includes(c)).map((c) => (
              <Badge
                key={c}
                variant="outline"
                onClick={() => toggleCondition(c)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleCondition(c);
                  }
                }}
                className="cursor-pointer px-3 py-2 rounded-lg bg-white dark:bg-[#111827] border-[#E2E8F0] dark:border-[#334155] text-xs font-medium text-[#334155] dark:text-[#CBD5E1] hover:border-[#0D9488] hover:text-[#0D9488] inline-flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> {c}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
