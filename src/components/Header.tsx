import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import type { AppView, Category, UserProfile } from '../types.ts';

interface HeaderProps {
  currentView: AppView;
  categories: Category[];
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigate: (view: AppView) => void;
  onOpenSearch: () => void;
  onOpenNewsletter: () => void;
  bookmarksCount: number;
  userProfile: UserProfile | null;
}

export function Header({
  currentView,
  categories,
  isDark,
  onToggleTheme,
  onNavigate,
  onOpenSearch,
  onOpenNewsletter,
  bookmarksCount,
  userProfile,
}: HeaderProps) {
  const [rubriquesOpen, setRubriquesOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setRubriquesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const todayStr = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const isNavActive = (check: boolean) =>
    check
      ? 'text-[#0A1628] dark:text-white underline decoration-[#2563EB] decoration-2 underline-offset-8'
      : 'text-slate-600 dark:text-slate-300 hover:text-[#0A1628] dark:hover:text-white';

  return (
    <>
      {/* ─── Primary Sticky Masthead (Strict 3-Zone Top Bar Contract) ─── */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#060D1A]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark (single line, no adjacent subtitle/badge) */}
          <button
            onClick={() => {
              onNavigate({ type: 'home' });
              setMobileMenuOpen(false);
            }}
            className="text-left font-serif text-lg sm:text-xl font-bold tracking-tight text-[#0A1628] dark:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-4"
            aria-label="STRONG MEDIATECH Accueil"
          >
            STRONG <span className="text-[#2563EB] dark:text-[#60A5FA]">MEDIATECH</span>
          </button>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
            aria-label="Navigation principale"
          >
            <button
              onClick={() => onNavigate({ type: 'home' })}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${isNavActive(currentView.type === 'home')}`}
            >
              À la une
            </button>
            <button
              onClick={() => onNavigate({ type: 'category', categoryId: 'ia' })}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${isNavActive(currentView.type === 'category' && currentView.categoryId === 'ia')}`}
            >
              IA
            </button>
            <button
              onClick={() => onNavigate({ type: 'category', categoryId: 'afrique-tech' })}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${isNavActive(currentView.type === 'category' && currentView.categoryId === 'afrique-tech')}`}
            >
              Afrique Tech
            </button>
            <button
              onClick={() => onNavigate({ type: 'decisions' })}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${isNavActive(currentView.type === 'decisions')}`}
            >
              Décisions
            </button>

            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setRubriquesOpen((v) => !v)}
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${isNavActive(currentView.type === 'about' || (currentView.type === 'category' && !['ia', 'afrique-tech'].includes(currentView.categoryId)))}`}
                aria-expanded={rubriquesOpen}
              >
                <span>Rubriques</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>

              {rubriquesOpen && (
                <div className="absolute left-0 top-full mt-4 w-72 bg-white dark:bg-[#0A1628] border border-slate-200 dark:border-slate-800 shadow-xl py-2 z-50">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        onNavigate({ type: 'category', categoryId: cat.id });
                        setRubriquesOpen(false);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                    >
                      <div className="text-sm font-medium text-[#0A1628] dark:text-slate-100">
                        {cat.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                        {cat.description}
                      </div>
                    </button>
                  ))}
                  <div className="border-t border-slate-200 dark:border-slate-800 mt-1 pt-1">
                    <button
                      onClick={() => {
                        onNavigate({ type: 'about' });
                        setRubriquesOpen(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-[#0A1628] dark:hover:text-white cursor-pointer"
                    >
                      À propos & Charte éditoriale
                    </button>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Zone 3: Single primary action button (+ mobile menu trigger) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onOpenNewsletter}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              Newsletter
            </button>
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Menu de navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1628] px-4 py-4 space-y-1">
            <button
              onClick={() => {
                onNavigate({ type: 'home' });
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left py-2.5 text-sm font-medium text-[#0A1628] dark:text-slate-100 border-b border-slate-100 dark:border-slate-800/70"
            >
              À la une
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  onNavigate({ type: 'category', categoryId: cat.id });
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left py-2.5 text-sm text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800/70"
              >
                {cat.name}
              </button>
            ))}
            <button
              onClick={() => {
                onNavigate({ type: 'decisions' });
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left py-2.5 text-sm text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800/70"
            >
              Décisions importantes
            </button>
            <button
              onClick={() => {
                onNavigate({ type: 'about' });
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left py-2.5 text-sm text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800/70"
            >
              À propos
            </button>
            <button
              onClick={() => {
                onNavigate({ type: 'admin' });
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left py-2.5 text-sm font-medium text-[#2563EB] dark:text-[#60A5FA]"
            >
              Espace rédaction & Admin
            </button>
          </div>
        )}
      </header>

      {/* ─── Editorial Utility Ribbon (non-sticky for clean mobile viewport budget) ─── */}
      <div className="border-b border-slate-200 dark:border-slate-800/80 bg-[#F8FAFC] dark:bg-[#0A1628]/70">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-3 min-w-0 truncate">
            <span className="capitalize truncate">{todayStr}</span>
            <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="hidden sm:inline truncate">
              L’actualité Tech. L’innovation. L’avenir.
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              onClick={onOpenSearch}
              className="inline-flex items-center gap-1.5 hover:text-[#0A1628] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Rechercher"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Rechercher</span>
            </button>

            <button
              onClick={() => onNavigate({ type: 'favorites' })}
              className="inline-flex items-center gap-1.5 hover:text-[#0A1628] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Articles favoris"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span className="hidden sm:inline tabular-nums">
                Favoris{bookmarksCount > 0 ? ` (${bookmarksCount})` : ''}
              </span>
            </button>

            <button
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 hover:text-[#0A1628] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={isDark ? 'Activer le mode clair' : 'Activer le mode sombre'}
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden md:inline">{isDark ? 'Clair' : 'Sombre'}</span>
            </button>

            <button
              onClick={() => onNavigate({ type: 'admin' })}
              className="inline-flex items-center gap-1.5 font-medium text-[#0A1628] dark:text-slate-200 hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {userProfile ? 'Rédaction' : 'Admin'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
