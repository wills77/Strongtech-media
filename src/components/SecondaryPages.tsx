import { ArrowLeft, ArrowRight, Bookmark } from 'lucide-react';
import type { AppView, Article, Author, Category } from '../types.ts';
import { formatFrenchDate } from '../lib/seedData.ts';
import { ArticleMedia } from './ArticleMedia.tsx';

interface CategoryPageProps {
  category: Category;
  articles: Article[];
  onNavigate: (view: AppView) => void;
}

export function CategoryPage({ category, articles, onNavigate }: CategoryPageProps) {
  const list = articles.filter((a) => a.categoryId === category.id);

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 min-h-screen">
      <button
        onClick={() => onNavigate({ type: 'home' })}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#0A1628] dark:hover:text-white mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Retour à la une
      </button>

      <header className="pb-10 border-b border-slate-200 dark:border-slate-800 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] dark:text-[#60A5FA] mb-2">
          Rubrique éditoriale
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#0A1628] dark:text-white">
          {category.name}
        </h1>
        <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {category.description}
        </p>
      </header>

      {list.length === 0 ? (
        <p className="py-16 text-sm text-slate-500 dark:text-slate-400">
          Aucun article publié dans cette rubrique pour le moment.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 pt-10">
          {list.map((art) => (
            <article
              key={art.id}
              onClick={() => onNavigate({ type: 'article', articleId: art.id })}
              className="group cursor-pointer flex flex-col"
            >
              <ArticleMedia
                src={art.coverImage}
                alt={art.title}
                categoryName={art.categoryName}
                aspectClass="aspect-[4/3]"
              />
              <div className="pt-4 flex flex-col flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span>{formatFrenchDate(art.publishedAt)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{art.readTimeMinutes} min</span>
                  {art.isDemo && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Démonstration</span>
                    </>
                  )}
                </div>
                <h2 className="font-serif text-xl font-semibold leading-snug text-[#0A1628] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors">
                  {art.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                  {art.subtitle}
                </p>
                <div className="mt-auto pt-4 text-xs text-slate-500 dark:text-slate-400">
                  Par {art.authorName}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

interface AuthorPageProps {
  author: Author;
  articles: Article[];
  onNavigate: (view: AppView) => void;
}

export function AuthorPage({ author, articles, onNavigate }: AuthorPageProps) {
  const list = articles.filter((a) => a.authorId === author.id);

  return (
    <main className="max-w-[1040px] mx-auto px-4 sm:px-6 py-12 min-h-screen">
      <button
        onClick={() => onNavigate({ type: 'home' })}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#0A1628] dark:hover:text-white mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Retour à la une
      </button>

      <header className="pb-10 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-6 items-start">
        <div className="w-16 h-16 shrink-0 flex items-center justify-center bg-[#0A1628] text-white font-serif text-xl font-semibold">
          {author.initials}
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] dark:text-[#60A5FA] mb-1">
            {author.roleTitle}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0A1628] dark:text-white">
            {author.name}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            {author.bio}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Spécialité : {author.specialty}
          </p>
        </div>
      </header>

      <section className="pt-8 divide-y divide-slate-200 dark:divide-slate-800">
        {list.length === 0 ? (
          <p className="py-8 text-sm text-slate-500">Aucun article publié sous cette signature.</p>
        ) : (
          list.map((art) => (
            <button
              key={art.id}
              onClick={() => onNavigate({ type: 'article', articleId: art.id })}
              className="w-full text-left py-6 flex items-start justify-between gap-6 group cursor-pointer"
            >
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                  {art.categoryName} · {formatFrenchDate(art.publishedAt)} · {art.readTimeMinutes} min
                </div>
                <h2 className="font-serif text-xl font-semibold text-[#0A1628] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA]">
                  {art.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 max-w-2xl">
                  {art.subtitle}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-2" />
            </button>
          ))
        )}
      </section>
    </main>
  );
}

interface FavoritesPageProps {
  savedIds: string[];
  articles: Article[];
  onToggleSave: (article: Article) => void;
  onNavigate: (view: AppView) => void;
}

export function FavoritesPage({
  savedIds,
  articles,
  onToggleSave,
  onNavigate,
}: FavoritesPageProps) {
  const saved = articles.filter((a) => savedIds.includes(a.id));

  return (
    <main className="max-w-[1040px] mx-auto px-4 sm:px-6 py-12 min-h-screen">
      <header className="pb-8 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] dark:text-[#60A5FA] mb-2">
          Bibliothèque personnelle
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0A1628] dark:text-white">
          Articles sauvegardés ({saved.length})
        </h1>
      </header>

      {saved.length === 0 ? (
        <div className="py-16 space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Vous n’avez encore enregistré aucun article dans vos favoris.
          </p>
          <button
            onClick={() => onNavigate({ type: 'home' })}
            className="px-5 py-2.5 text-sm font-medium bg-[#0A1628] dark:bg-[#2563EB] text-white cursor-pointer"
          >
            Parcourir la une
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {saved.map((art) => (
            <div key={art.id} className="py-6 flex items-start justify-between gap-6">
              <button
                onClick={() => onNavigate({ type: 'article', articleId: art.id })}
                className="text-left group cursor-pointer"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                  {art.categoryName} · {formatFrenchDate(art.publishedAt)}
                </div>
                <h2 className="font-serif text-xl font-semibold text-[#0A1628] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA]">
                  {art.title}
                </h2>
              </button>
              <button
                onClick={() => onToggleSave(art)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-red-400 hover:text-red-600 shrink-0 cursor-pointer"
              >
                <Bookmark className="w-3.5 h-3.5" fill="currentColor" />
                Retirer
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

interface AboutPageProps {
  authors: Author[];
  onNavigate: (view: AppView) => void;
}

export function AboutPage({ authors, onNavigate }: AboutPageProps) {
  return (
    <main className="max-w-[960px] mx-auto px-4 sm:px-6 py-12 min-h-screen space-y-14">
      <header className="pb-10 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] dark:text-[#60A5FA] mb-3">
          À propos de STRONG MEDIATECH
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#0A1628] dark:text-white leading-tight">
          L’actualité Tech. L’innovation. L’avenir.
        </h1>
        <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
          STRONG MEDIATECH est un média numérique indépendant consacré à l’actualité
          technologique, à l’intelligence artificielle, aux décisions politiques et
          réglementaires et aux transformations numériques en Afrique et dans le monde.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-3">
          <h2 className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-white">
            01. Exigence des sources & vérification
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Chaque information collectée automatiquement via nos flux RSS ou sources
            officielles passe obligatoirement par une file de validation éditoriale humaine
            avant publication. Les sources originales sont systématiquement citées et liées.
          </p>
        </div>
        <div className="space-y-3">
          <h2 className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-white">
            02. Usage responsable de l’IA
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            L’intelligence artificielle assiste nos journalistes dans la synthèse, la
            détection d’entités et la traduction, sans jamais inventer de citations,
            de chiffres ni de décisions. Aucune synthèse ne remplace le jugement humain.
          </p>
        </div>
      </section>

      <section className="pt-8 border-t border-slate-200 dark:border-slate-800">
        <h2 className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-white mb-6">
          La rédaction
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          {authors.map((a) => (
            <button
              key={a.id}
              onClick={() => onNavigate({ type: 'author', authorId: a.id })}
              className="text-left pb-6 border-b border-slate-200 dark:border-slate-800 group cursor-pointer"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-[#0A1628] text-white font-serif text-sm font-semibold flex items-center justify-center shrink-0">
                  {a.initials}
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#0A1628] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA]">
                    {a.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{a.roleTitle}</div>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {a.bio}
              </p>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
