import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { ActiveView } from '../types/concierge';

interface TopBarProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  onResetConversation: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const NAV_ITEMS: Array<{ id: ActiveView; label: string }> = [
  { id: 'konsultasi', label: 'Konsultasi' },
  { id: 'tinjau-draf', label: 'Tinjau Draf' },
  { id: 'prinsip', label: 'Prinsip Kaffah' },
  { id: 'panduan', label: 'Standar Adab' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onNavigate,
  onResetConversation,
  isDark,
  onToggleTheme,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#F7F6F2]/95 dark:bg-[#111412]/95 backdrop-blur-sm border-b border-[#E5E2DA] dark:border-[#2B312D] transition-colors duration-150">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        <a
          href="#konsultasi"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('konsultasi');
          }}
          className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#1A1D1B] dark:text-[#ECEEEB] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488] rounded"
        >
          Kaffah Concierge
        </a>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5E645F] dark:text-[#9CA49E]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors duration-150 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488] ${
                  isActive
                    ? 'text-[#14532D] dark:text-[#52C488] border-[#14532D] dark:border-[#52C488]'
                    : 'text-[#5E645F] dark:text-[#9CA49E] border-transparent hover:text-[#1A1D1B] dark:hover:text-[#ECEEEB]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1A1D1B] dark:text-[#ECEEEB] bg-white dark:bg-[#181C19] border border-[#E5E2DA] dark:border-[#2B312D] rounded-lg hover:bg-[#ECEAE3] dark:hover:bg-[#222824] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488]"
          >
            {isDark ? (
              <>
                <Sun className="w-3.5 h-3.5 text-[#FBBF24]" aria-hidden="true" />
                <span className="hidden sm:inline">Mode Terang</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-[#5E645F]" aria-hidden="true" />
                <span className="hidden sm:inline">Mode Gelap</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onResetConversation}
            className="px-4 py-2 text-xs font-medium text-white bg-[#14532D] dark:bg-[#166534] rounded-lg hover:bg-[#0F3F22] dark:hover:bg-[#15803D] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488] dark:focus-visible:ring-offset-[#111412]"
          >
            Percakapan Baru
          </button>
        </div>
      </div>

      {/* Mobile navigation bar */}
      <nav
        aria-label="Navigasi seluler"
        className="flex md:hidden items-center gap-5 px-4 pb-2.5 overflow-x-auto text-xs font-medium text-[#5E645F] dark:text-[#9CA49E]"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'text-[#14532D] dark:text-[#52C488] border-[#14532D] dark:border-[#52C488]'
                  : 'text-[#5E645F] dark:text-[#9CA49E] border-transparent'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
