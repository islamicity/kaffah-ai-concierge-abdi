import React, { useRef, useState } from 'react';
import {
  BookOpenCheck,
  Check,
  Compass,
  Copy,
  CornerDownRight,
  Feather,
  HeartHandshake,
  MessageSquarePlus,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { KAFFAH_EMBLEM_SRC, MASTODON_MAX_CHARS } from '../data/kaffahKnowledge';
import { ConciergeResponseData, MessageSentiment } from '../types/concierge';
import { TipsAkhlak } from './TipsAkhlak';

const SENTIMENT_META: Record<
  MessageSentiment,
  {
    bars: number;
    toneColor: string;
    barColor: string;
    Icon: React.FC<{ className?: string; 'aria-hidden'?: boolean }>;
  }
> = {
  Santun: {
    bars: 5,
    toneColor: 'text-[#14532D] dark:text-[#52C488]',
    barColor: 'bg-[#14532D] dark:bg-[#52C488]',
    Icon: Feather,
  },
  Empatik: {
    bars: 5,
    toneColor: 'text-[#14532D] dark:text-[#52C488]',
    barColor: 'bg-[#14532D] dark:bg-[#52C488]',
    Icon: HeartHandshake,
  },
  Persuasif: {
    bars: 4,
    toneColor: 'text-[#1E3A8A] dark:text-[#93C5FD]',
    barColor: 'bg-[#1E3A8A] dark:bg-[#60A5FA]',
    Icon: Compass,
  },
  'Hati-hati': {
    bars: 4,
    toneColor: 'text-[#854D0E] dark:text-[#FBBF24]',
    barColor: 'bg-[#854D0E] dark:bg-[#F59E0B]',
    Icon: ShieldCheck,
  },
  Netral: {
    bars: 3,
    toneColor: 'text-[#3F4540] dark:text-[#C5CCC7]',
    barColor: 'bg-[#5E645F] dark:bg-[#9CA49E]',
    Icon: Scale,
  },
};

const getLimitProgressState = (charLen: number) => {
  const ratio = charLen / MASTODON_MAX_CHARS;
  const percent = Math.round(ratio * 100);
  const clampedScale = Math.min(1, Math.max(0, ratio));
  const remaining = MASTODON_MAX_CHARS - charLen;

  if (charLen > MASTODON_MAX_CHARS) {
    return {
      percent,
      clampedScale,
      barClass: 'bg-[#DC2626] dark:bg-[#EF4444]',
      textClass: 'text-[#B91C1C] dark:text-[#F87171] font-medium',
      statusLabel: 'Melebihi batas',
      detailLabel: `lebih ${charLen - MASTODON_MAX_CHARS} karakter`,
    };
  }

  if (ratio >= 0.9) {
    return {
      percent,
      clampedScale,
      barClass: 'bg-[#DC2626] dark:bg-[#EF4444]',
      textClass: 'text-[#B91C1C] dark:text-[#F87171] font-medium',
      statusLabel: 'Hampir penuh',
      detailLabel: `tersisa ${remaining} karakter`,
    };
  }

  if (ratio >= 0.75) {
    return {
      percent,
      clampedScale,
      barClass: 'bg-[#EAB308] dark:bg-[#FACC15]',
      textClass: 'text-[#A16207] dark:text-[#FACC15] font-medium',
      statusLabel: 'Mendekati batas',
      detailLabel: `tersisa ${remaining} karakter`,
    };
  }

  return {
    percent,
    clampedScale,
    barClass: 'bg-[#16A34A] dark:bg-[#22C55E]',
    textClass: 'text-[#15803D] dark:text-[#4ADE80]',
    statusLabel: 'Aman',
    detailLabel: `tersisa ${remaining} karakter`,
  };
};

interface MastodonPostCardProps {
  response: ConciergeResponseData;
  timestamp: string;
  replyHandle?: string;
  onUseClarification?: (question: string) => void;
  onSelectForPreview?: (postText: string, index: number) => void;
}

export const MastodonPostCard: React.FC<MastodonPostCardProps> = ({
  response,
  timestamp,
  replyHandle,
  onUseClarification,
  onSelectForPreview,
}) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copyFailedIndex, setCopyFailedIndex] = useState<number | null>(null);
  const [activeThreadIndex, setActiveThreadIndex] = useState<number>(0);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const postRefs = useRef<Array<HTMLElement | null>>([]);
  const isThread = response.posts.length > 1;

  const handleCopy = async (text: string, idx: number) => {
    setCopyFailedIndex(null);
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      setCopiedIndex(idx);
      setTimeout(() => {
        setCopiedIndex((prev) => (prev === idx ? null : prev));
      }, 2200);
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (!copied) {
          throw new Error('execCommand copy failed');
        }
        setCopiedIndex(idx);
        setTimeout(() => {
          setCopiedIndex((prev) => (prev === idx ? null : prev));
        }, 2200);
      } catch {
        setCopyFailedIndex(idx);
        setTimeout(() => {
          setCopyFailedIndex((prev) => (prev === idx ? null : prev));
        }, 3000);
      }
    }
  };

  const handleCopyAll = () => {
    const joined = response.posts.join('\n\n---\n\n');
    void handleCopy(joined, -1);
  };

  const handleSelectPost = (post: string, idx: number, shouldScroll = false) => {
    setActiveThreadIndex(idx);
    onSelectForPreview?.(post, idx);
    if (shouldScroll) {
      postRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const getThreadStageLabel = (idx: number, total: number): string => {
    if (idx === 0) return 'Pembuka utas';
    if (idx === total - 1) return `Penutup utas · Membalas bagian ${idx}`;
    return `Lanjutan · Membalas bagian ${idx}`;
  };

  const sentiment = response.messageSentiment || 'Santun';
  const sentimentInfo = SENTIMENT_META[sentiment] ?? SENTIMENT_META.Santun;
  const SentimentIcon = sentimentInfo.Icon;

  return (
    <div className="space-y-4">
      <TipsAkhlak
        pillarsApplied={response.pillarsApplied}
        detectedLanguage={response.detectedLanguage}
        seedText={response.posts[0] ?? response.adabNote}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E645F] dark:text-[#9CA49E]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-[#1A1D1B] dark:text-[#ECEEEB]">Prinsip diterapkan:</span>
          <span>{response.pillarsApplied.join(' · ')}</span>
          <span aria-hidden="true">·</span>
          <span>{response.detectedLanguage}</span>
        </div>
        {isThread && (
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] dark:text-[#52C488] hover:underline whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488] rounded"
          >
            {copiedIndex === -1 ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Seluruh Utas Tersalin ke Clipboard</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Salin Seluruh Utas ke Clipboard</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Sentimen Pesan Visual Indicator (AI text analysis) */}
      <div
        aria-label={`Sentimen pesan: ${sentiment}`}
        className="flex flex-wrap items-center justify-between gap-3 py-2.5 border-y border-[#E5E2DA] dark:border-[#2B312D] text-xs"
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <SentimentIcon className={`w-3.5 h-3.5 shrink-0 ${sentimentInfo.toneColor}`} aria-hidden={true} />
          <span className="text-[#5E645F] dark:text-[#9CA49E]">Sentimen Pesan:</span>
          <span className={`font-semibold ${sentimentInfo.toneColor}`}>{sentiment}</span>
          {response.sentimentSummary && (
            <>
              <span aria-hidden="true" className="text-[#5E645F] dark:text-[#9CA49E]">·</span>
              <span className="text-[#5E645F] dark:text-[#9CA49E]">{response.sentimentSummary}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className="flex items-center gap-1"
            role="img"
            aria-label={`Skala keselarasan adab ${sentimentInfo.bars} dari 5`}
          >
            {[1, 2, 3, 4, 5].map((level) => (
              <span
                key={level}
                className={`h-1.5 w-3.5 rounded-xs transition-colors ${
                  level <= sentimentInfo.bars ? sentimentInfo.barColor : 'bg-[#E5E2DA] dark:bg-[#2B312D]'
                }`}
              />
            ))}
          </div>
          <span className="font-mono tabular-nums text-[11px] text-[#5E645F] dark:text-[#9CA49E]">
            {sentimentInfo.bars}/5
          </span>
        </div>
      </div>

      {/* Interactive Thread Flow Navigator when posts > 1 */}
      {isThread && (
        <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 px-3.5 bg-[#ECEAE3]/65 dark:bg-[#191E1B] border border-[#E5E2DA] dark:border-[#2B312D] rounded-lg">
          <div className="text-xs text-[#5E645F] dark:text-[#9CA49E]">
            <span className="font-semibold text-[#1A1D1B] dark:text-[#ECEEEB]">Alur Utas Mastodon</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{response.posts.length} bagian berurutan</span>
          </div>

          <div
            role="tablist"
            aria-label="Urutan bagian utas"
            className="inline-flex items-center gap-1 p-0.5 bg-[#F7F6F2] dark:bg-[#111412] border border-[#E5E2DA] dark:border-[#2B312D] rounded-md"
          >
            {response.posts.map((post, idx) => {
              const isSelected = activeThreadIndex === idx;
              const isStepCopied = copiedIndex === idx;
              return (
                <button
                  key={`step-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectPost(post, idx, true)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488] ${
                    isSelected
                      ? 'bg-white dark:bg-[#222824] text-[#14532D] dark:text-[#52C488] border border-[#E5E2DA] dark:border-[#363E39] shadow-2xs'
                      : 'text-[#5E645F] dark:text-[#9CA49E] hover:text-[#1A1D1B] dark:hover:text-[#ECEEEB]'
                  }`}
                >
                  <span className="font-mono tabular-nums">Bagian {idx + 1}</span>
                  {isStepCopied && (
                    <Check className="w-3 h-3 text-[#14532D] dark:text-[#52C488]" aria-label="tersalin" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Connected Thread Stack (or Single Post) */}
      <div className={isThread ? 'flex flex-col' : 'space-y-3'}>
        {response.posts.map((post, idx) => {
          const charLen = post.length;
          const limitState = getLimitProgressState(charLen);
          const isCopied = copiedIndex === idx;
          const isFailed = copyFailedIndex === idx;
          const isFirst = idx === 0;
          const isLast = idx === response.posts.length - 1;
          const isSelected = isThread && activeThreadIndex === idx;

          return (
            <div
              key={`${idx}-${post.slice(0, 16)}`}
              className={isThread ? 'flex items-stretch gap-3 sm:gap-4' : ''}
            >
              {/* Continuous Vertical Thread Spine */}
              {isThread && (
                <div
                  className="w-7 sm:w-8 shrink-0 flex flex-col items-center select-none"
                  aria-hidden="true"
                >
                  <div
                    className={`w-px h-5 ${
                      isFirst ? 'bg-transparent' : 'bg-[#C7C2B6] dark:bg-[#3A423D]'
                    }`}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => handleSelectPost(post, idx, false)}
                    className={`w-7 h-7 rounded-full border font-mono tabular-nums text-xs font-semibold flex items-center justify-center shrink-0 transition-colors duration-150 ${
                      isSelected
                        ? 'bg-[#14532D] dark:bg-[#166534] text-white border-[#14532D] dark:border-[#52C488]'
                        : 'bg-white dark:bg-[#181C19] text-[#1A1D1B] dark:text-[#ECEEEB] border-[#C7C2B6] dark:border-[#3A423D]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                  <div
                    className={`w-px flex-1 min-h-4 ${
                      isLast ? 'bg-transparent' : 'bg-[#C7C2B6] dark:bg-[#3A423D]'
                    }`}
                  />
                </div>
              )}

              <div className={`flex-1 min-w-0 ${isThread && !isLast ? 'pb-4' : ''}`}>
                <article
                  ref={(el) => {
                    postRefs.current[idx] = el;
                  }}
                  onClick={() => handleSelectPost(post, idx, false)}
                  className={`bg-white dark:bg-[#181C19] border rounded-xl p-5 transition-colors duration-150 ${
                    isSelected
                      ? 'border-[#14532D]/55 dark:border-[#52C488]/60'
                      : 'border-[#E5E2DA] dark:border-[#2B312D] hover:border-[#CFCAC0] dark:hover:border-[#3D4540]'
                  }`}
                >
                  {isThread && (
                    <div className="mb-3 pb-2.5 border-b border-[#E5E2DA]/70 dark:border-[#2B312D] flex items-center justify-between gap-3 text-xs text-[#5E645F] dark:text-[#9CA49E]">
                      <div className="inline-flex items-center gap-1.5 min-w-0">
                        {!isFirst && (
                          <CornerDownRight
                            className="w-3.5 h-3.5 text-[#14532D] dark:text-[#52C488] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span className="font-medium text-[#1A1D1B] dark:text-[#ECEEEB] truncate">
                          {getThreadStageLabel(idx, response.posts.length)}
                        </span>
                      </div>
                      <span className="font-mono tabular-nums shrink-0">
                        Urutan {idx + 1}/{response.posts.length}
                      </span>
                    </div>
                  )}

                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      {avatarFailed ? (
                        <div
                          className="w-10 h-10 rounded-lg bg-[#14532D]/10 dark:bg-[#52C488]/15 border border-[#14532D]/20 dark:border-[#52C488]/30 flex items-center justify-center shrink-0 text-[#14532D] dark:text-[#52C488]"
                          aria-hidden="true"
                        >
                          <Scale className="w-5 h-5" />
                        </div>
                      ) : (
                        <img
                          src={KAFFAH_EMBLEM_SRC}
                          alt="Emblem Kaffah AI Concierge"
                          referrerPolicy="no-referrer"
                          onError={() => setAvatarFailed(true)}
                          className="w-10 h-10 rounded-lg object-cover border border-[#E5E2DA] dark:border-[#2B312D] shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-sm font-semibold text-[#1A1D1B] dark:text-[#ECEEEB] truncate">
                          <span>Kaffah AI Concierge</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-[#5E645F] dark:text-[#9CA49E] truncate">
                          <span>@kaffah@fediverse.id</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{timestamp}</span>
                          {replyHandle && idx === 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Membalas {replyHandle}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`font-mono tabular-nums text-xs shrink-0 ${limitState.textClass}`}
                      title="Batas karakter Mastodon"
                    >
                      {charLen} / {MASTODON_MAX_CHARS} karakter
                    </span>
                  </div>

                  <div className="mt-3.5 text-[15px] leading-relaxed text-[#1A1D1B] dark:text-[#ECEEEB] whitespace-pre-line">
                    {post}
                  </div>

                  {/* Visual 480-character limit progress bar per post */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className={limitState.textClass}>{limitState.statusLabel}</span>
                        <span aria-hidden="true" className="text-[#5E645F] dark:text-[#9CA49E]">
                          ·
                        </span>
                        <span className="text-[#5E645F] dark:text-[#9CA49E] font-mono tabular-nums">
                          {limitState.detailLabel}
                        </span>
                      </div>
                      <span className="font-mono tabular-nums text-[#5E645F] dark:text-[#9CA49E] shrink-0">
                        {limitState.percent}% · {charLen}/{MASTODON_MAX_CHARS}
                      </span>
                    </div>

                    <div
                      role="progressbar"
                      aria-label={`Pemantau batas ${MASTODON_MAX_CHARS} karakter${
                        isThread ? ` bagian ${idx + 1}` : ''
                      }`}
                      aria-valuemin={0}
                      aria-valuemax={MASTODON_MAX_CHARS}
                      aria-valuenow={charLen}
                      aria-valuetext={`${charLen} dari ${MASTODON_MAX_CHARS} karakter (${limitState.statusLabel})`}
                      className="w-full h-1.5 rounded-full bg-[#ECEAE3] dark:bg-[#262C28] overflow-hidden"
                    >
                      <div
                        className={`h-full w-full origin-left rounded-full transition-[transform,background-color] duration-200 ${limitState.barClass}`}
                        style={{ transform: `scaleX(${limitState.clampedScale})` }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-[#E5E2DA] dark:border-[#2B312D] flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#5E645F] dark:text-[#9CA49E]" aria-live="polite">
                      {isCopied
                        ? 'Teks siap ditempel langsung ke kolom balasan Mastodon.'
                        : isFailed
                        ? 'Akses clipboard diblokir browser; silakan salin teks secara manual.'
                        : isThread
                        ? `Bagian ${idx + 1} dari ${response.posts.length} · ${
                            isLast ? 'Akhir utas' : `Lanjut ke bagian ${idx + 2}`
                          }`
                        : 'Siap untuk ditempel ke Mastodon'}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleCopy(post, idx);
                      }}
                      aria-label={
                        isCopied
                          ? 'Balasan tersalin ke clipboard'
                          : 'Salin ke Clipboard untuk Mastodon'
                      }
                      className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488] ${
                        isCopied
                          ? 'bg-[#14532D] dark:bg-[#166534] text-white border-[#14532D] dark:border-[#166534]'
                          : 'bg-[#F7F6F2] dark:bg-[#141715] text-[#1A1D1B] dark:text-[#ECEEEB] border-[#E5E2DA] dark:border-[#2B312D] hover:bg-[#ECEAE3] dark:hover:bg-[#222824]'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Tersalin ke Clipboard</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#5E645F] dark:text-[#9CA49E]" aria-hidden="true" />
                          <span>Salin ke Clipboard</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              </div>
            </div>
          );
        })}
      </div>

      {/* Scholarly Referral & Adab Note (unboxed hairline typography, never color-only) */}
      <div className="pt-2 border-t border-[#E5E2DA] dark:border-[#2B312D] space-y-2 text-xs text-[#5E645F] dark:text-[#9CA49E]">
        <p className="leading-relaxed">
          <span className="font-medium text-[#1A1D1B] dark:text-[#ECEEEB]">Catatan adab:</span> {response.adabNote}
        </p>

        {response.needsScholarlyReferral && (
          <div className="flex items-start gap-2 text-[#78350F] dark:text-[#FBBF24]">
            <BookOpenCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              <span className="font-semibold">Rujukan Ulama / Pakar:</span> Topik ini menyentuh hukum fikih spesifik atau keputusan krusial. Jawaban di atas adalah prinsip umum dan bukan fatwa mengikat.
            </p>
          </div>
        )}

        {response.clarifyingQuestion && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-[#1A1D1B] dark:text-[#ECEEEB]">
              <span className="font-medium">Klarifikasi singkat:</span> {response.clarifyingQuestion}
            </p>
            {onUseClarification && (
              <button
                type="button"
                onClick={() => onUseClarification(response.clarifyingQuestion!)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] dark:text-[#52C488] hover:underline whitespace-nowrap shrink-0"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Jawab Klarifikasi Ini</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
