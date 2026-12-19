import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ExternalLink,
  MessageSquare,
  Send,
  Share2,
  Trash2,
} from 'lucide-react';
import type { AppView, Article, CommentItem, UserProfile } from '../types.ts';
import { formatFrenchDateTime, isSafeHttpUrl } from '../lib/seedData.ts';
import { ArticleMedia } from './ArticleMedia.tsx';
import { addComment, deleteComment, fetchComments } from '../lib/firestoreApi.ts';
import { signInWithGoogle } from '../lib/firebase.ts';

interface ArticlePageProps {
  article: Article;
  relatedArticles: Article[];
  isSaved: boolean;
  onToggleSave: (article: Article) => void;
  onNavigate: (view: AppView) => void;
  userProfile: UserProfile | null;
  isLiveFirestoreArticle: boolean;
}

export function ArticlePage({
  article,
  relatedArticles,
  isSaved,
  onToggleSave,
  onNavigate,
  userProfile,
  isLiveFirestoreArticle,
}: ArticlePageProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  // "Comprendre l'actualité" AI Q&A
  const [question, setQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // Comments
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [commentText, setCommentText] = useState('');
  const [commentBusy, setCommentBusy] = useState(false);
  const [commentError, setCommentError] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const onScroll = () => {
      const h = document.documentElement;
      const total = h.scrollHeight - h.clientHeight;
      setScrollProgress(total > 0 ? Math.min(100, (h.scrollTop / total) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [article.id]);

  // Dynamic NewsArticle Schema.org JSON-LD for SEO
  useEffect(() => {
    const scriptId = 'smt-article-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: article.title,
      description: article.subtitle || article.summary,
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      author: { '@type': 'Person', name: article.authorName },
      publisher: { '@type': 'Organization', name: 'STRONG MEDIATECH' },
      articleSection: article.categoryName,
      inLanguage: 'fr',
    });
    document.head.appendChild(script);
    return () => {
      const el = document.getElementById(scriptId);
      if (el) el.remove();
    };
  }, [article]);

  useEffect(() => {
    if (!isLiveFirestoreArticle) {
      setComments([]);
      return;
    }
    let active = true;
    fetchComments(article.id)
      .then((list) => {
        if (active) setComments(list);
      })
      .catch((err) => {
        console.error('Comments load skipped:', err);
      });
    return () => {
      active = false;
    };
  }, [article.id, isLiveFirestoreArticle]);

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleExplainSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAiError('');
    setAiAnswer('');
    if (question.trim().length < 3) {
      setAiError('Posez une question plus précise sur cet article.');
      return;
    }
    setAiLoading(true);
    try {
      const bodyText = (article.bodyParagraphs || [])
        .map((s) => `${s.heading}\n${s.body}`)
        .join('\n\n');
      const res = await fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.trim(),
          articleTitle: article.title,
          articleSummary: article.summary,
          articleText: `${article.subtitle}\n\n${bodyText}`,
          sources: article.sources || [],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Réponse indisponible pour le moment.');
      }
      setAiAnswer(data.answer || '');
    } catch (err: unknown) {
      setAiError(
        err instanceof Error ? err.message : "Erreur lors de l'analyse de votre question.",
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handlePostComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    setCommentError('');
    if (commentText.trim().length < 2) {
      setCommentError('Votre commentaire est trop court.');
      return;
    }
    if (!isLiveFirestoreArticle) {
      setCommentError(
        "Cet article appartient à l'édition de démonstration. Publiez-le dans la base via l'Espace rédaction pour activer les commentaires.",
      );
      return;
    }
    setCommentBusy(true);
    try {
      const created = await addComment(
        article.id,
        userProfile.uid,
        userProfile.displayName,
        commentText.trim(),
      );
      setComments((prev) => [created, ...prev]);
      setCommentText('');
    } catch {
      setCommentError('Impossible de publier ce commentaire pour le moment.');
    } finally {
      setCommentBusy(false);
    }
  };

  const handleDeleteComment = async (cmtId: string) => {
    try {
      await deleteComment(article.id, cmtId);
      setComments((prev) => prev.filter((c) => c.id !== cmtId));
    } catch {
      setCommentError('Suppression refusée.');
    }
  };

  return (
    <article className="min-h-screen">
      {/* Reading Depth Bar */}
      <div className="fixed top-0 left-0 right-0 h-0.5 z-50 bg-transparent pointer-events-none">
        <div
          className="h-full bg-[#2563EB] transition-transform duration-100 origin-left"
          style={{ transform: `scaleX(${scrollProgress / 100})` }}
        />
      </div>

      {/* Header Zone */}
      <header className="max-w-[900px] mx-auto px-4 sm:px-6 pt-10 pb-8">
        <button
          onClick={() => onNavigate({ type: 'home' })}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#0A1628] dark:hover:text-white mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Retour à la une
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-4">
          <button
            onClick={() => onNavigate({ type: 'category', categoryId: article.categoryId })}
            className="font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
          >
            {article.categoryName}
          </button>
          <span aria-hidden="true">·</span>
          <span>{formatFrenchDateTime(article.publishedAt)}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{article.readTimeMinutes} min de lecture</span>
          {article.isDemo && (
            <>
              <span aria-hidden="true">·</span>
              <span>Édition de démonstration</span>
            </>
          )}
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold leading-[1.12] tracking-tight text-[#0A1628] dark:text-white">
          {article.title}
        </h1>

        <p className="mt-5 text-lg sm:text-xl text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
          {article.subtitle}
        </p>

        <div className="mt-7 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={() => onNavigate({ type: 'author', authorId: article.authorId })}
            className="text-left group cursor-pointer"
          >
            <div className="text-sm font-medium text-[#0A1628] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA]">
              Par {article.authorName}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {article.viewsCount.toLocaleString('fr-FR')} lectures
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleSave(article)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                isSaved
                  ? 'border-[#2563EB] bg-[#2563EB]/10 text-[#2563EB] dark:text-[#60A5FA]'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-[#0A1628] dark:hover:border-white'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
              {isSaved ? 'Enregistré' : 'Sauvegarder'}
            </button>
            <button
              onClick={handleCopyShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-[#0A1628] dark:hover:border-white transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#2563EB]" /> : <Share2 className="w-3.5 h-3.5" />}
              {copied ? 'Lien copié' : 'Partager'}
            </button>
          </div>
        </div>
      </header>

      {/* Cover Image */}
      <figure className="max-w-[1040px] mx-auto px-4 sm:px-6 mb-12">
        <ArticleMedia
          src={article.coverImage}
          alt={article.title}
          categoryName={article.categoryName}
          aspectClass="aspect-[16/9]"
        />
        {article.imageCaption && (
          <figcaption className="mt-2.5 text-xs font-serif italic text-slate-500 dark:text-slate-400">
            {article.imageCaption}
          </figcaption>
        )}
      </figure>

      {/* Main Asymmetric Reading Canvas */}
      <div className="max-w-[1040px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 max-w-2xl">
          {/* « Ce qu'il faut retenir » */}
          {article.keyTakeaways && article.keyTakeaways.length > 0 && (
            <section className="mb-10 p-6 sm:p-7 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1628]">
              <h2 className="font-serif text-lg font-semibold text-[#0A1628] dark:text-white mb-4">
                Ce qu’il faut retenir
              </h2>
              <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {article.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="font-mono text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] tabular-nums mt-1 shrink-0">
                      0{idx + 1}
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Opening Summary */}
          <p className="text-base sm:text-[17px] leading-[1.8] text-slate-800 dark:text-slate-200 mb-8 first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none first-letter:text-[#0A1628] dark:first-letter:text-white">
            {article.summary}
          </p>

          {/* Body Sections */}
          <div className="space-y-8">
            {(article.bodyParagraphs || []).map((sec, idx) => (
              <section key={idx}>
                {sec.heading && (
                  <h2 className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-white mb-3 mt-10">
                    {sec.heading}
                  </h2>
                )}
                <p className="text-base sm:text-[17px] leading-[1.8] text-slate-700 dark:text-slate-300 whitespace-pre-line">
                  {sec.body}
                </p>
              </section>
            ))}
          </div>

          {/* « Quel impact pour le secteur Tech ? » */}
          {article.impactAnalysis && (
            <section className="mt-12 p-6 sm:p-7 bg-[#0A1628] text-white">
              <p className="text-xs font-medium uppercase tracking-widest text-[#60A5FA] mb-2">
                Analyse d’impact
              </p>
              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-white mb-3">
                Quel impact pour le secteur Tech ?
              </h2>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {article.impactAnalysis}
              </p>
            </section>
          )}

          {/* « Comprendre l'actualité » AI Q&A */}
          <section className="mt-12 p-6 sm:p-7 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1628]">
            <p className="text-xs font-medium uppercase tracking-widest text-[#2563EB] dark:text-[#60A5FA] mb-1.5">
              Assistant de lecture
            </p>
            <h2 className="font-serif text-xl font-semibold text-[#0A1628] dark:text-white mb-2">
              Comprendre l’actualité
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
              Posez une question sur cet article : les réponses s’appuient strictement sur le
              texte ci-dessus et ses sources citées.
            </p>
            <form onSubmit={handleExplainSubmit} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ex. Quelles sont les conséquences concrètes pour les PME ?"
                className="flex-1 px-3.5 py-2.5 text-sm bg-[#F8FAFC] dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB]"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {aiLoading ? 'Analyse...' : 'Expliquer'}
              </button>
            </form>
            {aiError && (
              <p className="mt-3 text-xs text-red-600 dark:text-red-400">{aiError}</p>
            )}
            {aiAnswer && (
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                {aiAnswer}
              </div>
            )}
          </section>

          {/* Comments Section */}
          <section className="mt-14 pt-8 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 mb-6">
              <MessageSquare className="w-4 h-4 text-[#2563EB]" />
              <h2 className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-white">
                Commentaires ({comments.length})
              </h2>
            </div>

            {userProfile ? (
              <form onSubmit={handlePostComment} className="mb-8 space-y-3">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={3}
                  maxLength={1200}
                  placeholder="Partagez une analyse ou une réaction constructive..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0A1628] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB]"
                />
                {commentError && (
                  <p className="text-xs text-red-600 dark:text-red-400">{commentError}</p>
                )}
                <button
                  type="submit"
                  disabled={commentBusy}
                  className="px-5 py-2 text-xs font-medium bg-[#0A1628] dark:bg-[#2563EB] text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {commentBusy ? 'Publication...' : 'Publier le commentaire'}
                </button>
              </form>
            ) : (
              <div className="mb-8 p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1628] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Connectez-vous pour participer à la discussion éditoriale.
                </p>
                <button
                  onClick={() => signInWithGoogle()}
                  className="px-4 py-2 text-xs font-medium bg-[#0A1628] dark:bg-[#2563EB] text-white hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Se connecter avec Google
                </button>
              </div>
            )}

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {comments.map((cmt) => (
                <div key={cmt.id} className="py-5">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-[#0A1628] dark:text-slate-100">
                        {cmt.authorName}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span>{formatFrenchDateTime(cmt.createdAt)}</span>
                    </div>
                    {(userProfile?.uid === cmt.authorUid || userProfile?.role === 'admin') && (
                      <button
                        onClick={() => handleDeleteComment(cmt.id)}
                        className="text-slate-400 hover:text-red-500 cursor-pointer"
                        aria-label="Supprimer le commentaire"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {cmt.content}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Margin Sidebar: Sources, Tags, Related */}
        <aside className="lg:col-span-4 space-y-10">
          {article.sources && article.sources.length > 0 && (
            <div className="border-t border-slate-300 dark:border-slate-700 pt-5">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-4">
                Sources & références
              </h3>
              <ul className="space-y-3">
                {article.sources.map((src, idx) => (
                  <li key={idx} className="text-sm">
                    {isSafeHttpUrl(src.url) ? (
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-start gap-1.5 text-[#0A1628] dark:text-slate-200 hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
                      >
                        <span>{src.name}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-60" />
                      </a>
                    ) : (
                      <span className="text-slate-600 dark:text-slate-300">{src.name}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {article.tags && article.tags.length > 0 && (
            <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-3">
                Thématiques
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {article.tags.join(' · ')}
              </p>
            </div>
          )}

          {relatedArticles.length > 0 && (
            <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-4">
                Articles similaires
              </h3>
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {relatedArticles.slice(0, 3).map((rel) => (
                  <button
                    key={rel.id}
                    onClick={() => onNavigate({ type: 'article', articleId: rel.id })}
                    className="w-full text-left py-4 group cursor-pointer"
                  >
                    <div className="text-xs text-[#2563EB] dark:text-[#60A5FA] mb-1">
                      {rel.categoryName}
                    </div>
                    <div className="font-serif text-base font-medium leading-snug text-[#0A1628] dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors">
                      {rel.title}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </article>
  );
}
