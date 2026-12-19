import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, testFirestoreConnection } from './lib/firebase.ts';
import {
  fetchAnalytics,
  fetchAuthors,
  fetchCategories,
  fetchDecisions,
  fetchPublishedArticles,
  fetchUserBookmarks,
  syncUserProfile,
  toggleUserBookmark,
} from './lib/firestoreApi.ts';
import {
  DEMO_ARTICLES,
  DEMO_DECISIONS,
  INITIAL_ANALYTICS,
  INITIAL_AUTHORS,
  INITIAL_CATEGORIES,
} from './lib/seedData.ts';
import type {
  AnalyticsSnapshot,
  AppView,
  Article,
  Author,
  Category,
  TechnologyDecision,
  UserProfile,
} from './types.ts';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { Header } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { HomePage } from './components/HomePage.tsx';
import { ArticlePage } from './components/ArticlePage.tsx';
import { DecisionsPage } from './components/DecisionsPage.tsx';
import {
  AboutPage,
  AuthorPage,
  CategoryPage,
  FavoritesPage,
} from './components/SecondaryPages.tsx';
import { NewsletterModal } from './components/NewsletterModal.tsx';
import { SearchOverlay } from './components/SearchOverlay.tsx';
import { AdminStudio } from './components/AdminStudio.tsx';

function getInitialTheme(): boolean {
  if (typeof window === 'undefined') return false;
  return document.documentElement.classList.contains('dark');
}

function getLocalBookmarks(): string[] {
  try {
    const raw = localStorage.getItem('smt_bookmarks');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>({ type: 'home' });
  const [isDark, setIsDark] = useState<boolean>(getInitialTheme);
  const [newsletterOpen, setNewsletterOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Auth state
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  // Editorial datasets (live Firestore merged gracefully with transparent demo edition if unseeded)
  const [liveArticles, setLiveArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [authors, setAuthors] = useState<Author[]>(INITIAL_AUTHORS);
  const [decisions, setDecisions] = useState<TechnologyDecision[]>(DEMO_DECISIONS);
  const [analytics, setAnalytics] = useState<AnalyticsSnapshot[]>(INITIAL_ANALYTICS);
  const [savedIds, setSavedIds] = useState<string[]>(getLocalBookmarks);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      try {
        localStorage.setItem('smt_theme', next ? 'dark' : 'light');
      } catch {}
      return next;
    });
  }, []);

  const refreshPublicData = useCallback(async () => {
    try {
      const [arts, cats, auths, decs, stats] = await Promise.all([
        fetchPublishedArticles().catch(() => [] as Article[]),
        fetchCategories().catch(() => [] as Category[]),
        fetchAuthors().catch(() => [] as Author[]),
        fetchDecisions().catch(() => [] as TechnologyDecision[]),
        fetchAnalytics().catch(() => [] as AnalyticsSnapshot[]),
      ]);
      setLiveArticles(arts);
      if (cats.length) setCategories(cats);
      if (auths.length) setAuthors(auths);
      if (decs.length) setDecisions(decs);
      if (stats.length) setAnalytics(stats);
    } catch (err) {
      console.error('Public data refresh skipped:', err);
    }
  }, []);

  useEffect(() => {
    testFirestoreConnection();
    refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser && fbUser.email) {
        try {
          const profile = await syncUserProfile(
            fbUser.uid,
            fbUser.email,
            fbUser.displayName || fbUser.email.split('@')[0],
          );
          setUserProfile(profile);
          const bms = await fetchUserBookmarks(fbUser.uid).catch(() => []);
          if (bms.length) {
            setSavedIds(bms.map((b) => b.articleId));
          }
        } catch (err) {
          console.error('Auth profile sync error:', err);
          setUserProfile(null);
        }
      } else {
        setUserProfile(null);
        setSavedIds(getLocalBookmarks());
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const articles = liveArticles.length > 0 ? liveArticles : DEMO_ARTICLES;
  const isDemoMode = liveArticles.length === 0;

  const navigate = useCallback((view: AppView) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleToggleSave = useCallback(
    async (article: Article) => {
      const currentlySaved = savedIds.includes(article.id);
      const nextIds = currentlySaved
        ? savedIds.filter((id) => id !== article.id)
        : [article.id, ...savedIds];
      setSavedIds(nextIds);
      try {
        localStorage.setItem('smt_bookmarks', JSON.stringify(nextIds));
      } catch {}

      if (userProfile) {
        try {
          await toggleUserBookmark(userProfile.uid, article, currentlySaved);
        } catch (err) {
          console.error('Bookmark sync failed:', err);
        }
      }
    },
    [savedIds, userProfile],
  );

  const activeArticle = useMemo(() => {
    if (currentView.type !== 'article') return null;
    return articles.find((a) => a.id === currentView.articleId) || articles[0] || null;
  }, [currentView, articles]);

  const activeCategory = useMemo(() => {
    if (currentView.type !== 'category') return null;
    return categories.find((c) => c.id === currentView.categoryId) || categories[0];
  }, [currentView, categories]);

  const activeAuthor = useMemo(() => {
    if (currentView.type !== 'author') return null;
    return authors.find((a) => a.id === currentView.authorId) || authors[0];
  }, [currentView, authors]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#060D1A] text-[#0A1628] dark:text-slate-100 transition-colors">
        <Header
          currentView={currentView}
          categories={categories}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onNavigate={navigate}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenNewsletter={() => setNewsletterOpen(true)}
          bookmarksCount={savedIds.length}
          userProfile={userProfile}
        />

        <div className="flex-1">
          {currentView.type === 'home' && (
            <HomePage
              articles={articles}
              categories={categories}
              decisions={decisions}
              isDemoMode={isDemoMode}
              onNavigate={navigate}
              onOpenNewsletter={() => setNewsletterOpen(true)}
            />
          )}

          {currentView.type === 'article' && activeArticle && (
            <ArticlePage
              article={activeArticle}
              relatedArticles={articles.filter(
                (a) =>
                  a.id !== activeArticle.id &&
                  (a.categoryId === activeArticle.categoryId || a.isFeatured),
              )}
              isSaved={savedIds.includes(activeArticle.id)}
              onToggleSave={handleToggleSave}
              onNavigate={navigate}
              userProfile={userProfile}
              isLiveFirestoreArticle={liveArticles.some((a) => a.id === activeArticle.id)}
            />
          )}

          {currentView.type === 'category' && activeCategory && (
            <CategoryPage
              category={activeCategory}
              articles={articles}
              onNavigate={navigate}
            />
          )}

          {currentView.type === 'decisions' && <DecisionsPage decisions={decisions} />}

          {currentView.type === 'author' && activeAuthor && (
            <AuthorPage
              author={activeAuthor}
              articles={articles}
              onNavigate={navigate}
            />
          )}

          {currentView.type === 'favorites' && (
            <FavoritesPage
              savedIds={savedIds}
              articles={articles}
              onToggleSave={handleToggleSave}
              onNavigate={navigate}
            />
          )}

          {currentView.type === 'about' && (
            <AboutPage authors={authors} onNavigate={navigate} />
          )}

          {currentView.type === 'admin' && (
            <AdminStudio
              userProfile={userProfile}
              authReady={authReady}
              categories={categories}
              authors={authors}
              publicArticles={articles}
              publicDecisions={decisions}
              analytics={analytics}
              onDataRefresh={refreshPublicData}
            />
          )}
        </div>

        <Footer
          categories={categories}
          onNavigate={navigate}
          onOpenNewsletter={() => setNewsletterOpen(true)}
        />

        <NewsletterModal
          open={newsletterOpen}
          onClose={() => setNewsletterOpen(false)}
        />

        <SearchOverlay
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          articles={articles}
          decisions={decisions}
          onNavigate={navigate}
        />
      </div>
    </ErrorBoundary>
  );
}
