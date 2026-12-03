import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import {
  KAFFAH_COURTYARD_SRC,
  KAFFAH_PILLARS,
  MASTODON_MAX_CHARS,
} from '../data/kaffahKnowledge';
import { ConciergeResponseData } from '../types/concierge';

interface MastodonInspectorRailProps {
  selectedPostText: string | null;
  latestResponse: ConciergeResponseData | null;
  onOpenPrinciples: () => void;
}

export const MastodonInspectorRail: React.FC<MastodonInspectorRailProps> = ({
  selectedPostText,
  latestResponse,
  onOpenPrinciples,
}) => {
  const [bannerFailed, setBannerFailed] = useState(false);

  const charCount = selectedPostText ? selectedPostText.length : 0;
  const ratio = Math.min(100, Math.round((charCount / MASTODON_MAX_CHARS) * 100));
  const isOverLimit = charCount > MASTODON_MAX_CHARS;
  const hasTableOrCode = selectedPostText
    ? /```|\|.*\|.*\|/.test(selectedPostText)
    : false;

  const activePillars = latestResponse?.pillarsApplied ?? [];

  return (
    <aside className="space-y-6">
      {/* Compact editorial context image */}
      <div className="bg-white dark:bg-[#181C19] border border-[#E5E2DA] dark:border-[#2B312D] rounded-xl overflow-hidden">
        {bannerFailed ? (
          <div className="h-36 bg-[#EBE8DF] dark:bg-[#1E2420] flex items-center justify-center px-6 text-center">
            <p className="font-display text-base text-[#5E645F] dark:text-[#9CA49E]">
              Komunitas Mastodon Islamicity Kaffah
            </p>
          </div>
        ) : (
          <img
            src={KAFFAH_COURTYARD_SRC}
            alt="Arsitektur pelataran komunitas Islamicity Kaffah"
            referrerPolicy="no-referrer"
            onError={() => setBannerFailed(true)}
            className="w-full h-36 object-cover dark:brightness-90"
          />
        )}
        <div className="p-5 space-y-2">
          <p className="text-xs uppercase tracking-widest text-[#5E645F] dark:text-[#9CA49E] font-medium">
            Identitas Akun Fediverse
          </p>
          <p className="font-display text-lg font-semibold text-[#1A1D1B] dark:text-[#ECEEEB]">
            @kaffah@fediverse.id
          </p>
          <p className="text-xs leading-relaxed text-[#5E645F] dark:text-[#9CA49E]">
            Asisten komunitas untuk balasan santun, transparansi muamalah, dan literasi adab di jaringan Mastodon.
          </p>
        </div>
      </div>

      {/* Mastodon Formatting Meter */}
      <div className="bg-white dark:bg-[#181C19] border border-[#E5E2DA] dark:border-[#2B312D] rounded-xl p-5 space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-[#1A1D1B] dark:text-[#ECEEEB]">
            Pemeriksa Format Mastodon
          </h2>
          <span className="font-mono tabular-nums text-xs text-[#5E645F] dark:text-[#9CA49E]">
            {charCount} / {MASTODON_MAX_CHARS}
          </span>
        </div>

        <div className="w-full h-2 bg-[#ECEAE3] dark:bg-[#262C28] rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-200 ${
              isOverLimit ? 'bg-[#991B1B] dark:bg-[#F87171]' : 'bg-[#14532D] dark:bg-[#52C488]'
            }`}
            style={{ width: `${ratio}%` }}
          />
        </div>

        <ul className="space-y-2.5 text-xs text-[#5E645F] dark:text-[#9CA49E] pt-1">
          <li className="flex items-start gap-2">
            {charCount === 0 ? (
              <Info className="w-4 h-4 text-[#5E645F] dark:text-[#9CA49E] shrink-0 mt-0.5" aria-hidden="true" />
            ) : isOverLimit ? (
              <AlertCircle className="w-4 h-4 text-[#991B1B] dark:text-[#F87171] shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#14532D] dark:text-[#52C488] shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>
              {charCount === 0
                ? 'Kirim pertanyaan atau pilih salah satu skenario untuk memeriksa panjang balasan.'
                : isOverLimit
                ? `Melebihi batas ${MASTODON_MAX_CHARS} karakter.`
                : `Siap terbit: ${MASTODON_MAX_CHARS - charCount} karakter tersisa di bawah batas aman.`}
            </span>
          </li>

          <li className="flex items-start gap-2">
            {hasTableOrCode ? (
              <AlertCircle className="w-4 h-4 text-[#991B1B] dark:text-[#F87171] shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#14532D] dark:text-[#52C488] shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>
              {hasTableOrCode
                ? 'Terdeteksi tabel atau blok kode; sebaiknya ubah ke poin ringkas.'
                : 'Bebas tabel lebar dan blok kode panjang.'}
            </span>
          </li>

          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#14532D] dark:text-[#52C488] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              {latestResponse?.needsScholarlyReferral
                ? 'Rujukan ulama/pakar aktif: dijelaskan sebagai prinsip umum, bukan fatwa.'
                : 'Menjunjung sikap ilmiah rendah hati & tidak menerbitkan fatwa mengikat.'}
            </span>
          </li>
        </ul>
      </div>

      {/* Islamicity Kaffah Pillars Index */}
      <div className="border-t border-[#E5E2DA] dark:border-[#2B312D] pt-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-[#1A1D1B] dark:text-[#ECEEEB]">
            Pilar Islamicity Kaffah
          </h2>
          <button
            type="button"
            onClick={onOpenPrinciples}
            className="text-xs font-medium text-[#14532D] dark:text-[#52C488] hover:underline whitespace-nowrap shrink-0"
          >
            Lihat detail
          </button>
        </div>

        <div className="space-y-3">
          {KAFFAH_PILLARS.map((pillar) => {
            const isMatched = activePillars.some((ap) =>
              pillar.title.toLowerCase().includes(ap.toLowerCase().split(' ')[0])
            );
            return (
              <div
                key={pillar.number}
                className="flex items-baseline justify-between gap-3 text-xs pb-2 border-b border-[#E5E2DA]/70 dark:border-[#2B312D]/70 last:border-b-0"
              >
                <span
                  className={
                    isMatched
                      ? 'font-semibold text-[#14532D] dark:text-[#52C488]'
                      : 'font-medium text-[#1A1D1B] dark:text-[#ECEEEB]'
                  }
                >
                  {pillar.number}. {pillar.title}
                </span>
                <span className="text-[#5E645F] dark:text-[#9CA49E] shrink-0">
                  {isMatched ? 'Aktif' : 'Siaga'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
