import React, { useMemo, useState } from 'react';
import { BookOpen, RefreshCw } from 'lucide-react';
import {
  getInitialTipIndex,
  getMatchingAkhlakTips,
} from '../data/kaffahKnowledge';

interface TipsAkhlakProps {
  pillarsApplied: string[];
  detectedLanguage: string;
  seedText: string;
}

export const TipsAkhlak: React.FC<TipsAkhlakProps> = ({
  pillarsApplied,
  detectedLanguage,
  seedText,
}) => {
  const orderedTips = useMemo(
    () => getMatchingAkhlakTips(pillarsApplied),
    [pillarsApplied]
  );

  // Prioritize the top relevant pillar pool so cycling explores relevant tips first
  const [offset, setOffset] = useState(0);
  const initialIndex = useMemo(
    () => getInitialTipIndex(seedText, Math.min(orderedTips.length, 3)),
    [seedText, orderedTips.length]
  );

  const activeTip = orderedTips[(initialIndex + offset) % orderedTips.length];
  const isEnglish = detectedLanguage.toLowerCase().includes('english');
  const quoteText = isEnglish ? activeTip.quoteEn : activeTip.quoteId;

  const handleNextTip = () => {
    setOffset((prev) => (prev + 1) % orderedTips.length);
  };

  return (
    <aside
      aria-label="Tips Akhlak dan Adab Komunikasi"
      className="bg-[#F2EFE8] dark:bg-[#191E1B] border border-[#E5E2DA] dark:border-[#2B312D] rounded-xl px-5 py-4 space-y-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E645F] dark:text-[#9CA49E]">
        <div className="inline-flex items-center gap-2">
          <BookOpen className="w-3.5 h-3.5 text-[#14532D] dark:text-[#52C488] shrink-0" aria-hidden="true" />
          <span className="font-semibold text-[#14532D] dark:text-[#52C488]">Tips Akhlak</span>
          <span aria-hidden="true">·</span>
          <span>{activeTip.topicLabel}</span>
        </div>

        <button
          type="button"
          onClick={handleNextTip}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E645F] dark:text-[#9CA49E] hover:text-[#14532D] dark:hover:text-[#52C488] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488] rounded"
        >
          <RefreshCw className="w-3 h-3" aria-hidden="true" />
          <span>Kutipan lain</span>
        </button>
      </div>

      <blockquote className="font-display italic text-[15px] leading-relaxed text-[#1A1D1B] dark:text-[#ECEEEB]">
        “{quoteText}”
      </blockquote>

      <p className="text-xs text-[#5E645F] dark:text-[#9CA49E]">
        Sumber: {activeTip.source}
      </p>
    </aside>
  );
};
