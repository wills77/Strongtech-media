import { useMemo, useState, type FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { AppView, Article, Category, TechnologyDecision } from '../types.ts';
import { formatFrenchDate } from '../lib/seedData.ts';
import { ArticleMedia } from './ArticleMedia.tsx';
import { subscribeNewsletter } from '../lib/firestoreApi.ts';

interface HomePageProps {
  articles: Article[];
  categories: Category[];
  decisions: TechnologyDecision[];
  isDemoMode: boolean;
  onNavigate: (view: AppView) => void;
  onOpenNewsletter: () => void;
}

export function HomePage({
  articles,
  categories,
  decisions,
  isDemoMode,
  onNavigate,
}: HomePageProps) {
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [nlEmail, setNlEmail] = useState('');
  const [nlDone, setNlDone] = useState(false);
  const [nlBusy, setNlBusy] = useState(false);
  const [nlError, setNlError] = useState('');

  const featured = useMemo(() => {
    const flagged = articles.filter((a) => a.isFeatured);
    return flagged.length >= 3 ? flagged : articles.slice(0, 3);
  }, [articles]);

  const leadStory = featured[0];
  const secondaryStories = featured.slice(1, 3);

  const filteredLatest = useMemo(() => {
    const base =
      selectedFilter === 'all'
        ? articles
        : articles.filter((a) => a.categoryId === selectedFilter);
    return [...base].sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
  }, [articles, selectedFilter]);

  const popularStories = useMemo(() => {
    return [...articles].sort((a, b) => b.viewsCount - a.viewsCount).slice(0, 5);
  }, [articles]);

  const spotlightAfrica = useMemo(
    () => articles.find((a) => a.categoryId === 'afrique-tech'),
    [articles],
  );
  const spotlightScience = useMemo(
    () => articles.find((a) => a.categoryId === 'science-innovation'),
    [articles],
  );

  const handleInlineSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    setNlError('');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(nlEmail.trim())) {
      setNlError('Veuillez indiquer une adresse email valide.');
      return;
    }
    setNlBusy(true);
    try {
      await subscribeNewsletter(nlEmail.trim(), 'daily');
      setNlDone(true);
      setNlEmail('');
    } catch {
      setNlError("Impossible d'enregistrer votre adresse pour le moment.");
    } finally {
      setNlBusy(false);
    }
  };

  return (
    <main className="min-h-screen">
      {/* Subtle Demo Edition Banner when showing seeded editorial showcase */}
      {isDemoMode && (
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-5">
          <p className="text-xs text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-3">
            Édition de démonstration — Les articles et fiches ci-dessous illustrent la
            structure éditoriale de STRONG MEDIATECH. Connectez-vous à l’Espace rédaction
            pour initialiser la base ou publier vos actualités vérifiées.
          </p>
        </div>
      )}

      {/* ─── Section B: À la une (3-Tier Salience Editorial Front-Page) ─── */}
      {leadStory && (
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-8 pb-14 border-b border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Lead Story */}
            <article
              onClick={() => onNavigate({ type: 'article', articleId: leadStory.id })}
              className="lg:col-span-7 flex flex-col group cursor-pointer"
            >
              <ArticleMedia
                src={leadStory.coverImage}
                alt={leadStory.title}
                categoryName={leadStory.categoryName}
                aspectClass="aspect-[16/9]"
              />
              <div className="pt-5 flex flex-col flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
                  <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                    {leadStory.categoryName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatFrenchDate(leadStory.publishedAt)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{leadStory.readTimeMinutes} min</span>
                  {leadStory.isDemo && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Démonstration</span>
                    </>
                  )}
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold leading-[1.12] tracking-tight text-[#0A1628] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors">
                  {leadStory.title}
                </h1>

                <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  {leadStory.subtitle}
                </p>

                <div className="mt-auto pt-5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80">
                  <span>
                    Par {leadStory.authorName}
                    {leadStory.sources?.[0]?.name ? ` · Source : ${leadStory.sources[0].name}` : ''}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#0A1628] dark:text-slate-200 group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA]">
                    Lire l’article
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </article>

            {/* Secondary Features Stack */}
            <div className="lg:col-span-5 flex flex-col divide-y divide-slate-200 dark:divide-slate-800 lg:border-l lg:border-slate-200 dark:lg:border-slate-800 lg:pl-8">
              {secondaryStories.map((story, idx) => (
                <article
                  key={story.id}
                  onClick={() => onNavigate({ type: 'article', articleId: story.id })}
                  className={`group cursor-pointer flex flex-col flex-1 ${
                    idx === 0 ? 'pb-7' : 'pt-7'
                  }`}
                >
                  <ArticleMedia
                    src={story.coverImage}
                    alt={story.title}
                    categoryName={story.categoryName}
                    aspectClass="aspect-[16/9]"
                  />
                  <div className="pt-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                      <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                        {story.categoryName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatFrenchDate(story.publishedAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{story.readTimeMinutes} min</span>
                    </div>
                    <h2 className="font-serif text-xl sm:text-2xl font-semibold leading-snug text-[#0A1628] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors">
                      {story.title}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {story.subtitle}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── Section E: Décisions importantes (Midnight Architectural Band) ─── */}
      <section className="bg-[#0A1628] text-white py-14 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-slate-700/70">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-[#60A5FA] mb-2">
                Observatoire réglementaire & stratégique
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
                Décisions importantes du secteur Tech
              </h2>
            </div>
            <button
              onClick={() => onNavigate({ type: 'decisions' })}
              className="inline-flex items-center gap-2 text-sm font-medium text-blue-200 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ouvrir le suivi complet
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-700/70 pt-8">
            {decisions.slice(0, 3).map((dec, idx) => (
              <article
                key={dec.id}
                onClick={() => onNavigate({ type: 'decisions' })}
                className={`cursor-pointer group flex flex-col ${
                  idx === 0
                    ? 'pb-6 md:pb-0 md:pr-7'
                    : idx === 1
                      ? 'py-6 md:py-0 md:px-7'
                      : 'pt-6 md:pt-0 md:pl-7'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 mb-3">
                  <span className="font-semibold text-[#60A5FA] capitalize">
                    Statut : {dec.status}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{dec.region}</span>
                </div>
                <h3 className="font-serif text-lg sm:text-xl font-medium leading-snug text-white group-hover:text-blue-200 transition-colors mb-3">
                  {dec.title}
                </h3>
                <p className="text-xs text-slate-300/90 leading-relaxed mb-4 line-clamp-3">
                  <strong className="font-medium text-white">Conséquences :</strong>{' '}
                  {dec.consequences}
                </p>
                <div className="mt-auto pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span className="truncate">{dec.organization}</span>
                  <span className="tabular-nums shrink-0 ml-3">{dec.announcedAt}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Section C & D: Dernières actualités (70%) + Populaires (30%) ─── */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 border-b border-slate-200 dark:border-slate-800">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Chronological Latest Stream */}
          <div className="lg:col-span-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0A1628] dark:text-white">
                Dernières actualités
              </h2>
              <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900">
                <button
                  onClick={() => setSelectedFilter('all')}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedFilter === 'all'
                      ? 'bg-white dark:bg-[#0A1628] text-[#0A1628] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#0A1628] dark:hover:text-white'
                  }`}
                >
                  Tout
                </button>
                {categories.slice(0, 4).map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedFilter(cat.id)}
                    className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedFilter === cat.id
                        ? 'bg-white dark:bg-[#0A1628] text-[#0A1628] dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-[#0A1628] dark:hover:text-white'
                    }`}
                  >
                    {cat.id === 'ia'
                      ? 'IA'
                      : cat.id === 'actualites-tech'
                        ? 'Tech'
                        : cat.id === 'entreprises-tech'
                          ? 'Entreprises'
                          : 'Régulation'}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredLatest.length === 0 ? (
                <p className="py-10 text-sm text-slate-500 dark:text-slate-400">
                  Aucun article publié dans cette rubrique pour le moment.
                </p>
              ) : (
                filteredLatest.map((art) => (
                  <article
                    key={art.id}
                    onClick={() => onNavigate({ type: 'article', articleId: art.id })}
                    className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-5 group cursor-pointer"
                  >
                    <div className="sm:col-span-4">
                      <ArticleMedia
                        src={art.coverImage}
                        alt={art.title}
                        categoryName={art.categoryName}
                        aspectClass="aspect-[4/3]"
                      />
                    </div>
                    <div className="sm:col-span-8 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                          <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                            {art.categoryName}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formatFrenchDate(art.publishedAt)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{art.readTimeMinutes} min</span>
                        </div>
                        <h3 className="font-serif text-xl font-semibold leading-snug text-[#0A1628] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors">
                          {art.title}
                        </h3>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                          {art.summary}
                        </p>
                      </div>
                      <div className="pt-3 text-xs text-slate-500 dark:text-slate-400">
                        Par {art.authorName}
                        {art.isDemo ? ' · Démonstration' : ''}
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>

          {/* Popular Ranked Sidebar */}
          <aside className="lg:col-span-4 lg:border-l lg:border-slate-200 dark:lg:border-slate-800 lg:pl-8">
            <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-white">
                Actualités populaires
              </h2>
            </div>
            <ol className="divide-y divide-slate-200 dark:divide-slate-800">
              {popularStories.map((story, idx) => (
                <li key={story.id} className="py-5">
                  <button
                    onClick={() => onNavigate({ type: 'article', articleId: story.id })}
                    className="w-full text-left flex items-start gap-4 group cursor-pointer"
                  >
                    <span className="font-serif text-2xl font-semibold text-slate-300 dark:text-slate-700 tabular-nums leading-none shrink-0 mt-0.5">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                        {story.categoryName} ·{' '}
                        <span className="tabular-nums">
                          {story.viewsCount.toLocaleString('fr-FR')} lectures
                        </span>
                      </div>
                      <h3 className="font-serif text-base font-medium leading-snug text-[#0A1628] dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors">
                        {story.title}
                      </h3>
                    </div>
                  </button>
                </li>
              ))}
            </ol>

            {/* Quick Category Index */}
            <div className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-4">
                Explorer par rubrique
              </h3>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <button
                      onClick={() => onNavigate({ type: 'category', categoryId: cat.id })}
                      className="w-full py-2.5 flex items-center justify-between text-sm text-[#0A1628] dark:text-slate-200 hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors cursor-pointer"
                    >
                      <span>{cat.name}</span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-60" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {/* ─── Airy Dual Spotlight: Afrique Tech & Science ─── */}
      {(spotlightAfrica || spotlightScience) && (
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-stretch">
            {spotlightAfrica && (
              <article
                onClick={() => onNavigate({ type: 'article', articleId: spotlightAfrica.id })}
                className="group cursor-pointer flex flex-col"
              >
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] dark:text-[#60A5FA]">
                    Focus Afrique Tech
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Voir la rubrique
                  </span>
                </div>
                <ArticleMedia
                  src={spotlightAfrica.coverImage}
                  alt={spotlightAfrica.title}
                  categoryName={spotlightAfrica.categoryName}
                  aspectClass="aspect-[16/10]"
                />
                <h3 className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-white mt-5 group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors leading-snug">
                  {spotlightAfrica.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed line-clamp-2">
                  {spotlightAfrica.subtitle}
                </p>
              </article>
            )}

            {spotlightScience && (
              <article
                onClick={() => onNavigate({ type: 'article', articleId: spotlightScience.id })}
                className="group cursor-pointer flex flex-col"
              >
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] dark:text-[#60A5FA]">
                    Focus Science & Innovation
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Voir la rubrique
                  </span>
                </div>
                <ArticleMedia
                  src={spotlightScience.coverImage}
                  alt={spotlightScience.title}
                  categoryName={spotlightScience.categoryName}
                  aspectClass="aspect-[16/10]"
                />
                <h3 className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-white mt-5 group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors leading-snug">
                  {spotlightScience.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed line-clamp-2">
                  {spotlightScience.subtitle}
                </p>
              </article>
            )}
          </div>
        </section>
      )}

      {/* ─── Newsletter Band ─── */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4">
        <div className="border-t border-b border-slate-300 dark:border-slate-700 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] dark:text-[#60A5FA] mb-2">
              Newsletter quotidienne
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0A1628] dark:text-white">
              Comprenez les décisions qui façonnent l’avenir du numérique
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-xl">
              Chaque matin, une synthèse rigoureuse des actualités IA, des mouvements
              stratégiques et des innovations en Afrique Tech.
            </p>
          </div>
          <div className="lg:col-span-5">
            {nlDone ? (
              <div className="flex items-center gap-2 text-sm font-medium text-[#0A1628] dark:text-white py-3">
                <Check className="w-4 h-4 text-[#2563EB]" />
                <span>Votre inscription à la newsletter est bien enregistrée.</span>
              </div>
            ) : (
              <form onSubmit={handleInlineSubscribe} className="space-y-2">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    required
                    value={nlEmail}
                    onChange={(e) => setNlEmail(e.target.value)}
                    placeholder="votre@email.com"
                    className="flex-1 px-4 py-3 text-sm bg-white dark:bg-[#0A1628] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB]"
                  />
                  <button
                    type="submit"
                    disabled={nlBusy}
                    className="px-6 py-3 text-sm font-medium bg-[#0A1628] dark:bg-[#2563EB] hover:opacity-90 text-white transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {nlBusy ? 'Envoi...' : 'S’abonner'}
                  </button>
                </div>
                {nlError && (
                  <p className="text-xs text-red-600 dark:text-red-400">{nlError}</p>
                )}
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
