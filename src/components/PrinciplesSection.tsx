import React, { useState } from 'react';
import {
  CONCIERGE_STANDARDS,
  KAFFAH_COURTYARD_SRC,
  KAFFAH_PILLARS,
} from '../data/kaffahKnowledge';

interface PrinciplesSectionProps {
  mode: 'prinsip' | 'panduan';
  onStartConsultation: () => void;
}

export const PrinciplesSection: React.FC<PrinciplesSectionProps> = ({
  mode,
  onStartConsultation,
}) => {
  const [bannerFailed, setBannerFailed] = useState(false);

  return (
    <section className="max-w-[1040px] mx-auto py-8 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch border-b border-[#E5E2DA] dark:border-[#2B312D] pb-10">
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-widest text-[#5E645F] dark:text-[#9CA49E] font-medium">
              {mode === 'prinsip'
                ? 'Landasan Nilai Komunitas · Fediverse'
                : 'Etika & Format Microblogging · Mastodon'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1D1B] dark:text-[#ECEEEB] leading-tight">
              {mode === 'prinsip'
                ? 'Empat Pilar Islamicity Kaffah dalam Interaksi Daring'
                : 'Standar Pelayanan & Adab Komunikasi Concierge'}
            </h1>
            <p className="text-[15px] leading-relaxed text-[#5E645F] dark:text-[#9CA49E] max-w-prose">
              {mode === 'prinsip'
                ? 'Setiap balasan dirancang untuk menjaga keseimbangan antara kelembutan akhlak, keadilan muamalah, kemaslahatan sosial, dan kerendahan hati ilmiah di ekosistem terbuka Mastodon.'
                : 'Setiap respons diformulasikan ringkas di bawah 480 karakter agar mudah dipindai pada linimasa Fediverse, bebas jargon teknis berlebihan, dan tidak pernah menggantikan otoritas ulama.'}
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={onStartConsultation}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#14532D] dark:bg-[#166534] rounded-lg hover:bg-[#0F3F22] dark:hover:bg-[#15803D] transition-colors duration-150 whitespace-nowrap"
            >
              Kembali ke Studio Konsultasi
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          {bannerFailed ? (
            <div className="w-full h-full min-h-[240px] rounded-xl bg-[#EBE8DF] dark:bg-[#181C19] border border-[#E5E2DA] dark:border-[#2B312D] flex items-center justify-center p-8 text-center">
              <p className="font-display text-lg text-[#5E645F] dark:text-[#9CA49E]">
                Ruang Musyawarah &amp; Adab Komunitas Kaffah
              </p>
            </div>
          ) : (
            <figure className="h-full flex flex-col">
              <img
                src={KAFFAH_COURTYARD_SRC}
                alt="Pelataran perpustakaan tenang dengan pencahayaan pagi dan kisi kayu geometris"
                referrerPolicy="no-referrer"
                onError={() => setBannerFailed(true)}
                className="w-full h-64 lg:h-full object-cover rounded-xl border border-[#E5E2DA] dark:border-[#2B312D] dark:brightness-90"
              />
              <figcaption className="mt-2 text-xs text-[#5E645F] dark:text-[#9CA49E]">
                Fig. 1 — Ruang dialog komunitas yang teduh, terbuka, dan menjunjung hikmah komunikasi.
              </figcaption>
            </figure>
          )}
        </div>
      </div>

      {mode === 'prinsip' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
          {KAFFAH_PILLARS.map((pillar) => (
            <div
              key={pillar.number}
              className="pb-6 border-b border-[#E5E2DA] dark:border-[#2B312D] space-y-2.5"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="font-display text-xl font-semibold text-[#1A1D1B] dark:text-[#ECEEEB]">
                  {pillar.number}. {pillar.title}
                </h2>
                <span className="text-xs text-[#5E645F] dark:text-[#9CA49E] italic shrink-0">
                  {pillar.arabicConcept}
                </span>
              </div>
              <p className="text-[15px] leading-relaxed text-[#1A1D1B] dark:text-[#DCE1DD]">
                {pillar.summary}
              </p>
              <p className="text-xs leading-relaxed text-[#5E645F] dark:text-[#9CA49E]">
                <span className="font-medium text-[#14532D] dark:text-[#52C488]">Praktik di Mastodon:</span>{' '}
                {pillar.fediversePractice}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {CONCIERGE_STANDARDS.map((item) => (
            <div
              key={item.index}
              className="grid grid-cols-1 md:grid-cols-12 gap-4 pb-6 border-b border-[#E5E2DA] dark:border-[#2B312D]"
            >
              <div className="md:col-span-4">
                <span className="font-mono tabular-nums text-xs text-[#5E645F] dark:text-[#9CA49E]">
                  Standar {item.index}
                </span>
                <h2 className="font-display text-lg font-semibold text-[#1A1D1B] dark:text-[#ECEEEB] mt-1">
                  {item.rule}
                </h2>
              </div>
              <div className="md:col-span-8 flex items-center">
                <p className="text-[15px] leading-relaxed text-[#5E645F] dark:text-[#9CA49E]">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
