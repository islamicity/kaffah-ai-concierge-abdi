import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ArrowUpRight, Check, Download, Loader2, Send } from 'lucide-react';
import { TopBar } from './components/TopBar';
import { MastodonPostCard } from './components/MastodonPostCard';
import { MastodonInspectorRail } from './components/MastodonInspectorRail';
import { PrinciplesSection } from './components/PrinciplesSection';
import {
  getTopicCategoryLabel,
  MASTODON_MAX_CHARS,
  SCENARIO_PROMPTS,
  TOPIC_CATEGORY_OPTIONS,
} from './data/kaffahKnowledge';
import { downloadMarkdownArchive } from './utils/exportMarkdown';
import {
  ActiveView,
  ConciergeHistoryItem,
  ConciergeMode,
  ConciergeResponseData,
  ConversationTurn,
  LanguageChoice,
  ScenarioPrompt,
  TopicCategory,
} from './types/concierge';

function formatClockTime(date: Date): string {
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('konsultasi');
  const [mode, setMode] = useState<ConciergeMode>('single');
  const [category, setCategory] = useState<TopicCategory>('umum');
  const [language, setLanguage] = useState<LanguageChoice>('auto');
  const [replyHandle, setReplyHandle] = useState('');
  const [inputText, setInputText] = useState('');
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [selectedPostText, setSelectedPostText] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasExportedMd, setHasExportedMd] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  const composerRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('kaffah-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [isDark]);

  const handleNavigate = (view: ActiveView) => {
    setActiveView(view);
    if (view === 'tinjau-draf') {
      setMode('refine');
    } else if (view === 'konsultasi' && mode === 'refine') {
      setMode('single');
    }
  };

  const handleResetConversation = () => {
    setTurns([]);
    setSelectedPostText(null);
    setInputText('');
    setReplyHandle('');
    setActiveView('konsultasi');
    setMode('single');
    setCategory('umum');
    setTimeout(() => composerRef.current?.focus(), 60);
  };

  const submitQuery = async (
    promptText: string,
    overrideMode?: ConciergeMode,
    overrideHandle?: string,
    overrideCategory?: TopicCategory
  ) => {
    const trimmed = promptText.trim();
    if (!trimmed || isSubmitting) return;

    const effectiveMode = overrideMode ?? mode;
    const effectiveCategory = overrideCategory ?? category;
    const effectiveHandle = (overrideHandle ?? replyHandle).trim();
    const turnId = `turn-${Date.now()}`;
    const timestamp = formatClockTime(new Date());

    const history: ConciergeHistoryItem[] = turns
      .filter((t) => t.response && t.response.posts.length > 0)
      .flatMap((t) => [
        { role: 'user' as const, text: t.userPrompt },
        { role: 'assistant' as const, text: t.response!.posts.join('\n') },
      ])
      .slice(-6);

    const pendingTurn: ConversationTurn = {
      id: turnId,
      timestamp,
      mode: effectiveMode,
      category: effectiveCategory,
      replyHandle: effectiveHandle || undefined,
      userPrompt: trimmed,
      isLoading: true,
    };

    setTurns((prev) => [...prev, pendingTurn]);
    setInputText('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/concierge/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          mode: effectiveMode,
          category: effectiveCategory,
          replyHandle: effectiveHandle,
          language,
          history,
        }),
      });

      const data = (await res.json()) as ConciergeResponseData & { error?: string };

      if (!res.ok || data.error) {
        throw new Error(data.error || 'Terjadi kendala saat menghubungi Kaffah AI Concierge.');
      }

      setTurns((prev) =>
        prev.map((t) =>
          t.id === turnId
            ? {
                ...t,
                isLoading: false,
                response: data,
              }
            : t
        )
      );

      if (data.posts.length > 0) {
        setSelectedPostText(data.posts[0]);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal terhubung ke layanan concierge.';
      setTurns((prev) =>
        prev.map((t) =>
          t.id === turnId
            ? {
                ...t,
                isLoading: false,
                error: message,
              }
            : t
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitQuery(inputText);
  };

  const handleSelectScenario = (scenario: ScenarioPrompt) => {
    setActiveView('konsultasi');
    setMode(scenario.mode);
    setCategory(scenario.topicCategory);
    setReplyHandle(scenario.handle);
    setInputText(scenario.prompt);
    setTimeout(() => composerRef.current?.focus(), 40);
  };

  const handleUseClarification = (question: string) => {
    setInputText(`Terkait pertanyaan klarifikasi "${question}": `);
    composerRef.current?.focus();
  };

  const handleExportMarkdown = () => {
    if (turns.length === 0) return;
    downloadMarkdownArchive(turns);
    setHasExportedMd(true);
    setTimeout(() => {
      setHasExportedMd(false);
    }, 2200);
  };

  const latestCompletedTurn = [...turns]
    .reverse()
    .find((t) => t.response && t.response.posts.length > 0);

  const trimmedInput = inputText.trim();
  const charCount = inputText.length;
  const wordCount = trimmedInput ? trimmedInput.split(/\s+/).length : 0;
  const wordBudgetMax = mode === 'thread' ? 160 : 75;
  const wordRatio = Math.min(100, Math.round((wordCount / wordBudgetMax) * 100));

  const concisenessState =
    wordCount === 0
      ? {
          label: 'Siap diisi',
          barClass: 'bg-[#CFCAC0] dark:bg-[#3A423D]',
          textClass: 'text-[#5E645F] dark:text-[#9CA49E]',
        }
      : wordCount <= (mode === 'thread' ? 120 : 55)
      ? {
          label: 'Padat & ringkas',
          barClass: 'bg-[#14532D] dark:bg-[#52C488]',
          textClass: 'text-[#14532D] dark:text-[#52C488]',
        }
      : wordCount <= wordBudgetMax
      ? {
          label: 'Mendekati batas padat',
          barClass: 'bg-[#854D0E] dark:bg-[#F59E0B]',
          textClass: 'text-[#854D0E] dark:text-[#FBBF24]',
        }
      : {
          label: 'Cukup panjang',
          barClass: 'bg-[#991B1B] dark:bg-[#F87171]',
          textClass: 'text-[#991B1B] dark:text-[#F87171]',
        };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] dark:bg-[#111412] text-[#1A1D1B] dark:text-[#ECEEEB] transition-colors duration-150">
      <TopBar
        activeView={activeView}
        onNavigate={handleNavigate}
        onResetConversation={handleResetConversation}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-8 py-8">
        {activeView === 'prinsip' || activeView === 'panduan' ? (
          <PrinciplesSection
            mode={activeView}
            onStartConsultation={() => handleNavigate('konsultasi')}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Primary Workspace Column */}
            <div className="lg:col-span-8 space-y-6">
              {/* Concise Studio Header */}
              <section className="pb-6 border-b border-[#E5E2DA] dark:border-[#2B312D] space-y-3">
                <p className="text-xs uppercase tracking-widest text-[#5E645F] dark:text-[#9CA49E] font-medium">
                  Asisten Komunitas Fediverse · Islamicity Kaffah
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1A1D1B] dark:text-[#ECEEEB] leading-snug">
                  {mode === 'refine'
                    ? 'Sempurnakan Draf Postingan Mastodon Anda'
                    : 'Susun Balasan Komunitas yang Santun & Ringkas'}
                </h1>
                <p className="text-sm leading-relaxed text-[#5E645F] dark:text-[#9CA49E] max-w-2xl">
                  {mode === 'refine'
                    ? 'Tempelkan draf balasan atau pengumuman Anda di bawah. Concierge akan meninjau akhlak komunikasi, kejelasan pesan, dan memadatkannya agar nyaman dibaca di bawah 480 karakter.'
                    : 'Ajukan pertanyaan warga, topik muamalah, atau situasi diskusi di Mastodon. Jawaban disusun ringkas di bawah 480 karakter dengan hikmah komunikasi dan rujukan ahli bila menyentuh fikih spesifik.'}
                </p>
              </section>

              {/* Composer Panel */}
              <section
                aria-label="Penyusun pesan concierge"
                className="bg-white dark:bg-[#181C19] border border-[#E5E2DA] dark:border-[#2B312D] rounded-xl p-5 sm:p-6 space-y-4"
              >
                {/* Segmented Mode & Language Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div
                    role="group"
                    aria-label="Format keluaran Mastodon"
                    className="inline-flex items-center p-1 bg-[#F7F6F2] dark:bg-[#111412] border border-[#E5E2DA] dark:border-[#2B312D] rounded-lg"
                  >
                    <button
                      type="button"
                      onClick={() => setMode('single')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                        mode === 'single'
                          ? 'bg-white dark:bg-[#222824] text-[#1A1D1B] dark:text-[#ECEEEB] shadow-xs border border-[#E5E2DA] dark:border-[#363E39]'
                          : 'text-[#5E645F] dark:text-[#9CA49E] hover:text-[#1A1D1B] dark:hover:text-[#ECEEEB]'
                      }`}
                    >
                      Balasan Tunggal (≤480)
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('thread')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                        mode === 'thread'
                          ? 'bg-white dark:bg-[#222824] text-[#1A1D1B] dark:text-[#ECEEEB] shadow-xs border border-[#E5E2DA] dark:border-[#363E39]'
                          : 'text-[#5E645F] dark:text-[#9CA49E] hover:text-[#1A1D1B] dark:hover:text-[#ECEEEB]'
                      }`}
                    >
                      Utas Ringkas
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('refine')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                        mode === 'refine'
                          ? 'bg-white dark:bg-[#222824] text-[#1A1D1B] dark:text-[#ECEEEB] shadow-xs border border-[#E5E2DA] dark:border-[#363E39]'
                          : 'text-[#5E645F] dark:text-[#9CA49E] hover:text-[#1A1D1B] dark:hover:text-[#ECEEEB]'
                      }`}
                    >
                      Tinjau Draf Saya
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <div className="flex items-center gap-2">
                      <label htmlFor="category-select" className="text-[#5E645F] dark:text-[#9CA49E] whitespace-nowrap">
                        Kategori:
                      </label>
                      <select
                        id="category-select"
                        value={category}
                        onChange={(e) => setCategory(e.target.value as TopicCategory)}
                        className="bg-[#F7F6F2] dark:bg-[#141715] border border-[#E5E2DA] dark:border-[#2B312D] rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#1A1D1B] dark:text-[#ECEEEB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488]"
                      >
                        {TOPIC_CATEGORY_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <label htmlFor="language-select" className="text-[#5E645F] dark:text-[#9CA49E] whitespace-nowrap">
                        Bahasa:
                      </label>
                      <select
                        id="language-select"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value as LanguageChoice)}
                        className="bg-[#F7F6F2] dark:bg-[#141715] border border-[#E5E2DA] dark:border-[#2B312D] rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#1A1D1B] dark:text-[#ECEEEB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488]"
                      >
                        <option value="auto">Otomatis</option>
                        <option value="id">Bahasa Indonesia</option>
                        <option value="en">English</option>
                      </select>
                    </div>
                  </div>
                </div>

                {category !== 'umum' && (
                  <p className="text-xs text-[#5E645F] dark:text-[#9CA49E]">
                    <span className="font-medium text-[#14532D] dark:text-[#52C488]">
                      Konteks {getTopicCategoryLabel(category)}:
                    </span>{' '}
                    {TOPIC_CATEGORY_OPTIONS.find((opt) => opt.value === category)?.contextHint}
                  </p>
                )}

                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                    <label
                      htmlFor="reply-handle"
                      className="text-xs font-medium text-[#5E645F] dark:text-[#9CA49E] whitespace-nowrap shrink-0"
                    >
                      Membalas akun (opsional):
                    </label>
                    <input
                      id="reply-handle"
                      type="text"
                      value={replyHandle}
                      onChange={(e) => setReplyHandle(e.target.value)}
                      placeholder="contoh: @anggota@mastodon.social"
                      className="flex-1 bg-[#F7F6F2] dark:bg-[#141715] border border-[#E5E2DA] dark:border-[#2B312D] rounded-lg px-3 py-1.5 text-xs text-[#1A1D1B] dark:text-[#ECEEEB] placeholder:text-[#8A8F8A] dark:placeholder:text-[#6E7771] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488]"
                    />
                  </div>

                  <div>
                    <label htmlFor="concierge-input" className="sr-only">
                      Pertanyaan atau draf Mastodon
                    </label>
                    <textarea
                      ref={composerRef}
                      id="concierge-input"
                      rows={4}
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder={
                        mode === 'refine'
                          ? 'Tempelkan draf tulisan Mastodon Anda di sini untuk diperhalus adabnya dan diringkas di bawah 480 karakter…'
                          : 'Tuliskan pertanyaan komunitas, situasi diskusi, atau isu muamalah yang ingin dijawab…'
                      }
                      className="w-full bg-[#F7F6F2] dark:bg-[#141715] border border-[#E5E2DA] dark:border-[#2B312D] rounded-lg p-3.5 text-sm leading-relaxed text-[#1A1D1B] dark:text-[#ECEEEB] placeholder:text-[#8A8F8A] dark:placeholder:text-[#6E7771] resize-y focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div
                      aria-live="polite"
                      className="flex flex-col gap-1.5 min-w-[220px]"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E645F] dark:text-[#9CA49E] font-mono tabular-nums">
                        <span className="font-medium text-[#1A1D1B] dark:text-[#ECEEEB]">
                          {wordCount} kata
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {charCount}
                          {mode === 'refine' ? ` / ${MASTODON_MAX_CHARS}` : ''} karakter
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-sans font-medium ${concisenessState.textClass}`}>
                          {concisenessState.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <div
                          className="w-36 h-1.5 bg-[#ECEAE3] dark:bg-[#262C28] rounded-full overflow-hidden"
                          role="progressbar"
                          aria-label="Indikator kepadatan jumlah kata"
                          aria-valuenow={wordCount}
                          aria-valuemin={0}
                          aria-valuemax={wordBudgetMax}
                        >
                          <div
                            className={`h-full transition-all duration-150 ${concisenessState.barClass}`}
                            style={{ width: `${wordRatio}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-[#5E645F] dark:text-[#9CA49E] font-mono tabular-nums">
                          target ≤ {wordBudgetMax} kata
                          {mode === 'refine' && charCount > MASTODON_MAX_CHARS
                            ? ` · akan diringkas ≤ ${MASTODON_MAX_CHARS} kar`
                            : ''}
                        </span>
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmitting || !inputText.trim()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#14532D] dark:bg-[#166534] rounded-lg hover:bg-[#0F3F22] dark:hover:bg-[#15803D] disabled:opacity-45 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488] dark:focus-visible:ring-offset-[#181C19]"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          <span>Menyusun Balasan…</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" aria-hidden="true" />
                          <span>
                            {mode === 'refine' ? 'Sempurnakan Draf' : 'Susun Balasan'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </section>

              {/* Empty state with curated scenarios OR Conversation Thread */}
              {turns.length === 0 ? (
                <section aria-label="Contoh skenario komunitas" className="space-y-4 pt-2">
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="font-display text-lg font-semibold text-[#1A1D1B] dark:text-[#ECEEEB]">
                      Skenario Uji Cepat Komunitas
                    </h2>
                    <span className="text-xs text-[#5E645F] dark:text-[#9CA49E]">
                      Klik untuk mengisi penyusun pesan
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {SCENARIO_PROMPTS.map((scenario) => (
                      <button
                        key={scenario.id}
                        type="button"
                        onClick={() => handleSelectScenario(scenario)}
                        className="text-left bg-white dark:bg-[#181C19] border border-[#E5E2DA] dark:border-[#2B312D] hover:border-[#14532D]/50 dark:hover:border-[#52C488]/50 rounded-xl p-4 transition-colors duration-150 flex flex-col justify-between gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488]"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs text-[#5E645F] dark:text-[#9CA49E]">
                            <span>
                              {scenario.category} · {scenario.mode === 'thread' ? 'Utas' : 'Balasan Tunggal'}
                            </span>
                            <ArrowUpRight
                              className="w-3.5 h-3.5 text-[#5E645F] dark:text-[#9CA49E] group-hover:text-[#14532D] dark:group-hover:text-[#52C488] transition-colors shrink-0"
                              aria-hidden="true"
                            />
                          </div>
                          <h3 className="font-display text-base font-semibold text-[#1A1D1B] dark:text-[#ECEEEB]">
                            {scenario.title}
                          </h3>
                          <p className="text-xs leading-relaxed text-[#5E645F] dark:text-[#9CA49E] line-clamp-2">
                            {scenario.prompt}
                          </p>
                        </div>
                        <div className="text-xs text-[#5E645F] dark:text-[#9CA49E] truncate">
                          Dari {scenario.handle}
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              ) : (
                <section aria-label="Riwayat konsultasi" className="space-y-6 pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5E2DA] dark:border-[#2B312D]">
                    <div>
                      <h2 className="font-display text-lg font-semibold text-[#1A1D1B] dark:text-[#ECEEEB]">
                        Riwayat &amp; Arsip Draf
                      </h2>
                      <p className="text-xs text-[#5E645F] dark:text-[#9CA49E] font-mono tabular-nums">
                        {turns.length} sesi percakapan tersimpan di sesi ini
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleExportMarkdown}
                      className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488] ${
                        hasExportedMd
                          ? 'bg-[#14532D] dark:bg-[#166534] text-white border-[#14532D] dark:border-[#166534]'
                          : 'bg-white dark:bg-[#181C19] text-[#1A1D1B] dark:text-[#ECEEEB] border-[#E5E2DA] dark:border-[#2B312D] hover:bg-[#ECEAE3] dark:hover:bg-[#222824]'
                      }`}
                    >
                      {hasExportedMd ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Arsip .md Diunduh</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5 text-[#5E645F] dark:text-[#9CA49E]" aria-hidden="true" />
                          <span>Unduh Arsip (.md)</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="space-y-8">
                    {turns.map((turn) => (
                    <div
                      key={turn.id}
                      className="space-y-4 pb-8 border-b border-[#E5E2DA] dark:border-[#2B312D] last:border-b-0"
                    >
                      {/* User Message */}
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E645F] dark:text-[#9CA49E]">
                          <span className="font-semibold text-[#1A1D1B] dark:text-[#ECEEEB]">
                            {turn.replyHandle || 'Anggota Komunitas'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{turn.timestamp}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {turn.mode === 'thread'
                              ? 'Permintaan Utas'
                              : turn.mode === 'refine'
                              ? 'Tinjau Draf'
                              : 'Pertanyaan Langsung'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Kategori: {getTopicCategoryLabel(turn.category)}</span>
                        </div>
                        <p className="text-sm leading-relaxed text-[#1A1D1B] dark:text-[#ECEEEB] bg-[#ECEAE3]/60 dark:bg-[#191E1B] border border-[#E5E2DA] dark:border-[#2B312D] rounded-xl px-4 py-3">
                          {turn.userPrompt}
                        </p>
                      </div>

                      {/* Assistant Response / Loading / Error */}
                      {turn.isLoading && (
                        <div className="bg-white dark:bg-[#181C19] border border-[#E5E2DA] dark:border-[#2B312D] rounded-xl p-5 flex items-center gap-3 text-sm text-[#5E645F] dark:text-[#9CA49E]">
                          <Loader2 className="w-4 h-4 animate-spin text-[#14532D] dark:text-[#52C488]" aria-hidden="true" />
                          <span>Merumuskan jawaban ringkas berlandaskan Islamicity Kaffah…</span>
                        </div>
                      )}

                      {turn.error && (
                        <div
                          role="alert"
                          className="bg-white dark:bg-[#181C19] border border-[#991B1B]/40 dark:border-[#F87171]/40 rounded-xl p-4 flex items-start justify-between gap-4"
                        >
                          <div className="flex items-start gap-2.5 text-sm text-[#991B1B] dark:text-[#F87171]">
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{turn.error}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              void submitQuery(turn.userPrompt, turn.mode, turn.replyHandle, turn.category)
                            }
                            className="text-xs font-medium text-[#1A1D1B] dark:text-[#ECEEEB] underline whitespace-nowrap shrink-0"
                          >
                            Coba lagi
                          </button>
                        </div>
                      )}

                      {turn.response && (
                        <MastodonPostCard
                          response={turn.response}
                          timestamp={turn.timestamp}
                          replyHandle={turn.replyHandle}
                          onUseClarification={handleUseClarification}
                          onSelectForPreview={(postText) => setSelectedPostText(postText)}
                        />
                      )}
                    </div>
                  ))}
                  </div>
                </section>
              )}
            </div>

            {/* Right Context & Mastodon Inspector Column */}
            <div className="lg:col-span-4">
              <MastodonInspectorRail
                selectedPostText={selectedPostText}
                latestResponse={latestCompletedTurn?.response ?? null}
                onOpenPrinciples={() => handleNavigate('prinsip')}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-[#E5E2DA] dark:border-[#2B312D] py-6 px-4 sm:px-8 mt-8">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5E645F] dark:text-[#9CA49E]">
          <p>
            Kaffah AI Concierge · Jaringan Komunitas Mastodon Berlandaskan Islamicity Kaffah
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('prinsip')}
              className="hover:text-[#1A1D1B] dark:hover:text-[#ECEEEB] transition-colors"
            >
              Empat Pilar Nilai
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('panduan')}
              className="hover:text-[#1A1D1B] dark:hover:text-[#ECEEEB] transition-colors"
            >
              Standar Adab &amp; Rujukan Ulama
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
