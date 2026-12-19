import { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type { DecisionStatus, TechnologyDecision } from '../types.ts';
import { isSafeHttpUrl } from '../lib/seedData.ts';

interface DecisionsPageProps {
  decisions: TechnologyDecision[];
}

const STATUS_FILTERS: Array<{ value: 'all' | DecisionStatus; label: string }> = [
  { value: 'all', label: 'Toutes' },
  { value: 'en vigueur', label: 'En vigueur' },
  { value: 'adoptée', label: 'Adoptées' },
  { value: 'annoncée', label: 'Annoncées' },
  { value: 'contestée', label: 'Contestées' },
  { value: 'suspendue', label: 'Suspendues' },
];

export function DecisionsPage({ decisions }: DecisionsPageProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | DecisionStatus>('all');
  const [regionFilter, setRegionFilter] = useState<string>('all');

  const regions = useMemo(() => {
    const set = new Set<string>();
    decisions.forEach((d) => set.add(d.region));
    return ['all', ...Array.from(set)];
  }, [decisions]);

  const filtered = useMemo(() => {
    return decisions.filter((d) => {
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (regionFilter !== 'all' && d.region !== regionFilter) return false;
      return true;
    });
  }, [decisions, statusFilter, regionFilter]);

  const getStatusColorClass = (status: DecisionStatus) => {
    switch (status) {
      case 'en vigueur':
        return 'text-emerald-700 dark:text-emerald-400';
      case 'adoptée':
        return 'text-[#2563EB] dark:text-[#60A5FA]';
      case 'annoncée':
        return 'text-amber-700 dark:text-amber-400';
      case 'contestée':
        return 'text-rose-700 dark:text-rose-400';
      case 'suspendue':
        return 'text-slate-600 dark:text-slate-400';
    }
  };

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 min-h-screen">
      <header className="pb-10 border-b border-slate-200 dark:border-slate-800 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] dark:text-[#60A5FA] mb-3">
          Observatoire des décisions
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#0A1628] dark:text-white leading-tight">
          Suivi des décisions technologiques et réglementaires
        </h1>
        <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Chaque fiche distingue explicitement une proposition ou annonce politique d’un
          texte adopté, contesté ou effectivement entré en vigueur, avec ses conséquences
          attendues pour les entreprises et les utilisateurs.
        </p>
      </header>

      {/* Filter Bar */}
      <div className="py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900">
          {STATUS_FILTERS.map((sf) => (
            <button
              key={sf.value}
              onClick={() => setStatusFilter(sf.value)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === sf.value
                  ? 'bg-white dark:bg-[#0A1628] text-[#0A1628] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0A1628] dark:hover:text-white'
              }`}
            >
              {sf.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs">
          <label htmlFor="region-select" className="text-slate-500 dark:text-slate-400">
            Région :
          </label>
          <select
            id="region-select"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="px-3 py-2 bg-white dark:bg-[#0A1628] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white focus:outline-none focus:border-[#2563EB]"
          >
            {regions.map((reg) => (
              <option key={reg} value={reg}>
                {reg === 'all' ? 'Toutes les régions' : reg}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Decision Records */}
      <div className="divide-y divide-slate-200 dark:divide-slate-800">
        {filtered.length === 0 ? (
          <p className="py-12 text-sm text-slate-500 dark:text-slate-400">
            Aucune décision ne correspond à ces critères.
          </p>
        ) : (
          filtered.map((dec) => (
            <article key={dec.id} className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-4 space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <p className={`font-semibold uppercase tracking-wider ${getStatusColorClass(dec.status)}`}>
                  Statut : {dec.status}
                </p>
                <p className="text-sm font-medium text-[#0A1628] dark:text-slate-100">
                  {dec.organization}
                </p>
                <p>
                  {dec.region} · {dec.decisionType}
                </p>
                <dl className="pt-3 space-y-1 tabular-nums">
                  <div>
                    <dt className="inline text-slate-400">Annoncée : </dt>
                    <dd className="inline text-slate-700 dark:text-slate-300">{dec.announcedAt}</dd>
                  </div>
                  {dec.effectiveDate && (
                    <div>
                      <dt className="inline text-slate-400">Entrée en vigueur : </dt>
                      <dd className="inline text-slate-700 dark:text-slate-300">
                        {dec.effectiveDate}
                      </dd>
                    </div>
                  )}
                </dl>
                {dec.isDemo && (
                  <p className="pt-2 text-[11px] italic text-slate-400">
                    Fiche de démonstration éditoriale
                  </p>
                )}
              </div>

              <div className="lg:col-span-8 space-y-4">
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0A1628] dark:text-white leading-snug">
                  {dec.title}
                </h2>
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                  {dec.summary}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 text-sm">
                  <div>
                    <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Acteurs concernés
                    </h3>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {dec.affectedEntities}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Conséquences possibles
                    </h3>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {dec.consequences}
                    </p>
                  </div>
                </div>
                <div className="pt-2 text-xs">
                  {isSafeHttpUrl(dec.officialSourceUrl) ? (
                    <a
                      href={dec.officialSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                    >
                      Source officielle : {dec.officialSourceName}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="text-slate-500 dark:text-slate-400">
                      Source officielle : {dec.officialSourceName}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </main>
  );
}
