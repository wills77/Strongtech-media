import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import type { AppView, Article, TechnologyDecision } from '../types.ts';
import { formatFrenchDate } from '../lib/seedData.ts';

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  articles: Article[];
  decisions: TechnologyDecision[];
  onNavigate: (view: AppView) => void;
}

export function SearchOverlay({
  open,
  onClose,
  articles,
  decisions,
  onNavigate,
}: SearchOverlayProps) {
  const [queryText, setQueryText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQueryText('');
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const term = queryText.trim().toLowerCase();

  const matchedArticles = useMemo(() => {
    if (!term) return articles.slice(0, 5);
    return articles.filter(
      (a) =>
        a.title.toLowerCase().includes(term) ||
        a.subtitle.toLowerCase().includes(term) ||
        a.categoryName.toLowerCase().includes(term) ||
        a.summary.toLowerCase().includes(term) ||
        (a.tags || []).some((t) => t.toLowerCase().includes(term)),
    );
  }, [articles, term]);

  const matchedDecisions = useMemo(() => {
    if (!term) return decisions.slice(0, 3);
    return decisions.filter(
      (d) =>
        d.title.toLowerCase().includes(term) ||
        d.organization.toLowerCase().includes(term) ||
        d.region.toLowerCase().includes(term) ||
        d.summary.toLowerCase().includes(term),
    );
  }, [decisions, term]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Recherche éditoriale"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-[#0A1628] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Rechercher un article, un sujet IA, une décision ou une région..."
            className="w-full bg-transparent text-sm sm:text-base text-[#0A1628] dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-[#0A1628] dark:hover:text-white cursor-pointer"
            aria-label="Fermer la recherche"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800">
          <div className="p-5 space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {term ? `Articles (${matchedArticles.length})` : 'Sélection récente'}
            </h3>
            {matchedArticles.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-2">
                Aucun article ne correspond à « {queryText} ».
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {matchedArticles.map((art) => (
                  <button
                    key={art.id}
                    onClick={() => {
                      onNavigate({ type: 'article', articleId: art.id });
                      onClose();
                    }}
                    className="w-full text-left py-3 flex items-start justify-between gap-4 group cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                        {art.categoryName} · {formatFrenchDate(art.publishedAt)}
                      </div>
                      <div className="font-serif text-base font-medium text-[#0A1628] dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors line-clamp-2">
                        {art.title}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-2 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {term ? `Décisions (${matchedDecisions.length})` : 'Décisions suivies'}
            </h3>
            {matchedDecisions.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-2">
                Aucune décision trouvée.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {matchedDecisions.map((dec) => (
                  <button
                    key={dec.id}
                    onClick={() => {
                      onNavigate({ type: 'decisions' });
                      onClose();
                    }}
                    className="w-full text-left py-3 flex items-start justify-between gap-4 group cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                        {dec.organization} · {dec.region} · {dec.status}
                      </div>
                      <div className="text-sm font-medium text-[#0A1628] dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors line-clamp-1">
                        {dec.title}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
