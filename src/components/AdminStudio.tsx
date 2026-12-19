import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  Database,
  LogOut,
  Plus,
  RefreshCw,
  Trash2,
  XCircle,
} from 'lucide-react';
import type {
  AnalyticsSnapshot,
  Article,
  ArticleStatus,
  Author,
  AutomationLog,
  Category,
  CollectedNews,
  DecisionStatus,
  NewsletterSubscriber,
  Source,
  TechnologyDecision,
  UserProfile,
  UserRole,
} from '../types.ts';
import { EDITORIAL_IMAGES, formatFrenchDateTime, slugify } from '../lib/seedData.ts';
import {
  addAutomationLog,
  deleteArticle,
  deleteDecision,
  deleteSourceAdmin,
  deleteSubscriberAdmin,
  fetchAllArticlesAdmin,
  fetchAutomationLogsAdmin,
  fetchCollectedNewsAdmin,
  fetchSourcesAdmin,
  fetchSubscribersAdmin,
  listUsersAdmin,
  recordEditorialReview,
  saveArticle,
  saveCollectedNewsItem,
  saveDecision,
  saveSourceAdmin,
  seedInitialEditorialDatabase,
  updateSubscriberStatusAdmin,
  updateUserRoleAdmin,
} from '../lib/firestoreApi.ts';
import { logOut, signInWithGoogle } from '../lib/firebase.ts';
import { AdminAiAssistant } from './AdminAiAssistant.tsx';

type AdminTab =
  | 'stats'
  | 'articles'
  | 'validation'
  | 'sources'
  | 'assistant'
  | 'decisions'
  | 'community';

interface AdminStudioProps {
  userProfile: UserProfile | null;
  authReady: boolean;
  categories: Category[];
  authors: Author[];
  publicArticles: Article[];
  publicDecisions: TechnologyDecision[];
  analytics: AnalyticsSnapshot[];
  onDataRefresh: () => Promise<void>;
}

const IMAGE_PRESETS = [
  { label: 'Data Center IA', value: EDITORIAL_IMAGES.aiSovereignty },
  { label: 'Hub Afrique Tech', value: EDITORIAL_IMAGES.africaHub },
  { label: 'Laboratoire Quantique', value: EDITORIAL_IMAGES.quantumLab },
  { label: 'Institution Européenne', value: EDITORIAL_IMAGES.euRegulation },
  { label: 'Robotique de précision', value: EDITORIAL_IMAGES.roboticsLab },
  { label: 'Wafer Silicium', value: EDITORIAL_IMAGES.siliconWafer },
];

export function AdminStudio({
  userProfile,
  authReady,
  categories,
  authors,
  publicArticles,
  publicDecisions,
  analytics,
  onDataRefresh,
}: AdminStudioProps) {
  const [tab, setTab] = useState<AdminTab>('stats');
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Admin datasets
  const [adminArticles, setAdminArticles] = useState<Article[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [collected, setCollected] = useState<CollectedNews[]>([]);
  const [logs, setLogs] = useState<AutomationLog[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [busy, setBusy] = useState(false);
  const [enrichAi, setEnrichAi] = useState(true);

  // Article editor state
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [artTitle, setArtTitle] = useState('');
  const [artSubtitle, setArtSubtitle] = useState('');
  const [artCategory, setArtCategory] = useState('ia');
  const [artAuthor, setArtAuthor] = useState('redaction-strong');
  const [artCover, setArtCover] = useState<string>(EDITORIAL_IMAGES.aiSovereignty);
  const [artSummary, setArtSummary] = useState('');
  const [artBody, setArtBody] = useState('');
  const [artTakeaways, setArtTakeaways] = useState('');
  const [artImpact, setArtImpact] = useState('');
  const [artSourceName, setArtSourceName] = useState('');
  const [artSourceUrl, setArtSourceUrl] = useState('');
  const [artReadTime, setArtReadTime] = useState(5);
  const [artStatus, setArtStatus] = useState<ArticleStatus>('published');
  const [artFeatured, setArtFeatured] = useState(false);
  const [artDemo, setArtDemo] = useState(false);

  // Source creation
  const [srcName, setSrcName] = useState('');
  const [srcUrl, setSrcUrl] = useState('');
  const [srcCat, setSrcCat] = useState('actualites-tech');

  // Decision editor
  const [decTitle, setDecTitle] = useState('');
  const [decOrg, setDecOrg] = useState('');
  const [decRegion, setDecRegion] = useState('Union européenne');
  const [decType, setDecType] = useState('Réglementation IA');
  const [decAnnounced, setDecAnnounced] = useState(new Date().toISOString().slice(0, 10));
  const [decEffective, setDecEffective] = useState('');
  const [decSummary, setDecSummary] = useState('');
  const [decAffected, setDecAffected] = useState('');
  const [decConsequences, setDecConsequences] = useState('');
  const [decSourceName, setDecSourceName] = useState('');
  const [decSourceUrl, setDecSourceUrl] = useState('');
  const [decStatus, setDecStatus] = useState<DecisionStatus>('annoncée');

  const isStaff =
    userProfile &&
    ['admin', 'editor', 'writer', 'journalist'].includes(userProfile.role);
  const isAdmin = userProfile?.role === 'admin';

  const loadAdminData = useCallback(async () => {
    if (!isStaff) return;
    setErrorMsg('');
    try {
      const [arts, srcs, cols, lgs] = await Promise.all([
        fetchAllArticlesAdmin(),
        fetchSourcesAdmin(),
        fetchCollectedNewsAdmin(),
        fetchAutomationLogsAdmin(),
      ]);
      setAdminArticles(arts);
      setSources(srcs);
      setCollected(cols);
      setLogs(lgs);

      if (isAdmin) {
        const [subs, usr] = await Promise.all([
          fetchSubscribersAdmin(),
          listUsersAdmin(),
        ]);
        setSubscribers(subs);
        setUsers(usr);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Impossible de charger toutes les données éditoriales.');
    }
  }, [isStaff, isAdmin]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const showToast = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 4000);
  };

  const categoryChartData = useMemo(() => {
    const sourceList = adminArticles.length ? adminArticles : publicArticles;
    return categories.map((cat) => ({
      name:
        cat.id === 'ia'
          ? 'IA'
          : cat.id === 'actualites-tech'
            ? 'Tech'
            : cat.id === 'entreprises-tech'
              ? 'Entreprises'
              : cat.id === 'decisions-regulations'
                ? 'Régulations'
                : cat.id === 'afrique-tech'
                  ? 'Afrique'
                  : 'Science',
      articles: sourceList.filter((a) => a.categoryId === cat.id).length,
      lectures: sourceList
        .filter((a) => a.categoryId === cat.id)
        .reduce((acc, a) => acc + a.viewsCount, 0),
    }));
  }, [adminArticles, publicArticles, categories]);

  const handleSeed = async () => {
    if (!isAdmin) return;
    setBusy(true);
    setErrorMsg('');
    try {
      const { count } = await seedInitialEditorialDatabase();
      await onDataRefresh();
      await loadAdminData();
      showToast(`Base initialisée avec ${count} documents éditoriaux et sources RSS.`);
    } catch {
      setErrorMsg("Échec de l'initialisation de la base Firestore.");
    } finally {
      setBusy(false);
    }
  };

  const resetArticleForm = () => {
    setEditingArticleId(null);
    setArtTitle('');
    setArtSubtitle('');
    setArtSummary('');
    setArtBody('');
    setArtTakeaways('');
    setArtImpact('');
    setArtSourceName('');
    setArtSourceUrl('');
    setArtReadTime(5);
    setArtStatus('published');
    setArtFeatured(false);
    setArtDemo(false);
  };

  const loadArticleForEdit = (a: Article) => {
    setEditingArticleId(a.id);
    setArtTitle(a.title);
    setArtSubtitle(a.subtitle);
    setArtCategory(a.categoryId);
    setArtAuthor(a.authorId);
    setArtCover(a.coverImage || EDITORIAL_IMAGES.aiSovereignty);
    setArtSummary(a.summary);
    setArtBody(
      (a.bodyParagraphs || [])
        .map((s) => (s.heading ? `## ${s.heading}\n${s.body}` : s.body))
        .join('\n\n'),
    );
    setArtTakeaways((a.keyTakeaways || []).join('\n'));
    setArtImpact(a.impactAnalysis || '');
    setArtSourceName(a.sources?.[0]?.name || '');
    setArtSourceUrl(a.sources?.[0]?.url || '');
    setArtReadTime(a.readTimeMinutes);
    setArtStatus(a.status);
    setArtFeatured(a.isFeatured);
    setArtDemo(a.isDemo);
    setTab('articles');
  };

  const handleSaveArticle = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!artTitle.trim() || !artSummary.trim()) {
      setErrorMsg('Le titre et le résumé sont obligatoires.');
      return;
    }
    const cat = categories.find((c) => c.id === artCategory) || categories[0];
    const authObj = authors.find((a) => a.id === artAuthor) || authors[0];
    const sections = artBody
      .split(/\n{2,}/)
      .map((block) => block.trim())
      .filter(Boolean)
      .map((block) => {
        if (block.startsWith('## ')) {
          const lines = block.split('\n');
          return {
            heading: lines[0].replace(/^##\s*/, '').trim(),
            body: lines.slice(1).join('\n').trim() || lines[0].replace(/^##\s*/, '').trim(),
          };
        }
        return { heading: '', body: block };
      });
    const takeaways = artTakeaways
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 5);
    const sourcesArr = artSourceName.trim()
      ? [{ name: artSourceName.trim(), url: artSourceUrl.trim() }]
      : [];

    setBusy(true);
    try {
      await saveArticle({
        id: editingArticleId || undefined,
        slug: slugify(artTitle),
        title: artTitle.trim(),
        subtitle: artSubtitle.trim() || artSummary.trim(),
        categoryId: cat.id,
        categoryName: cat.name,
        tags: [cat.name],
        coverImage: artCover.trim(),
        authorId: authObj.id,
        authorName: authObj.name,
        summary: artSummary.trim(),
        keyTakeaways: takeaways,
        impactAnalysis: artImpact.trim(),
        bodyParagraphs: sections,
        sources: sourcesArr,
        readTimeMinutes: artReadTime,
        status: artStatus,
        isFeatured: artFeatured,
        isDecisionRelated: Boolean(artImpact.trim()),
        isDemo: artDemo,
        viewsCount: editingArticleId
          ? adminArticles.find((x) => x.id === editingArticleId)?.viewsCount || 0
          : 0,
        publishedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      resetArticleForm();
      await loadAdminData();
      await onDataRefresh();
      showToast('Article enregistré avec succès.');
    } catch {
      setErrorMsg("Impossible d'enregistrer cet article.");
    } finally {
      setBusy(false);
    }
  };

  const handleCollectSource = async (src: Source) => {
    setBusy(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/rss/collect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceName: src.name,
          sourceUrl: src.url,
          categoryId: src.categoryId,
          enrichWithAi: enrichAi,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        await saveSourceAdmin({
          ...src,
          lastFetchedAt: new Date().toISOString(),
          lastError: data.error || 'Erreur de collecte',
        });
        await addAutomationLog({
          jobType: 'rss_collect',
          status: 'error',
          summary: `${src.name} : ${data.error || 'échec de lecture RSS'}`,
          itemsProcessed: 0,
          createdAt: new Date().toISOString(),
        });
        throw new Error(data.error || 'Erreur de collecte RSS');
      }

      const incoming = (data.items || []) as Array<Omit<CollectedNews, 'id'>>;
      let savedCount = 0;
      for (const item of incoming) {
        const createdId = await saveCollectedNewsItem(item);
        if (createdId) savedCount++;
      }

      await saveSourceAdmin({
        ...src,
        lastFetchedAt: new Date().toISOString(),
        lastError: '',
        itemsCollected: (src.itemsCollected || 0) + savedCount,
      });

      await addAutomationLog({
        jobType: 'rss_collect',
        status: savedCount > 0 ? 'success' : 'partial',
        summary: `${src.name} : ${savedCount} nouvelle(s) dépêche(s) mise(s) en file de validation (${incoming.length} analysées).`,
        itemsProcessed: savedCount,
        createdAt: new Date().toISOString(),
      });

      await loadAdminData();
      showToast(`${src.name} : ${savedCount} nouvelle(s) dépêche(s) ajoutée(s) en validation.`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur lors de la collecte.');
      await loadAdminData();
    } finally {
      setBusy(false);
    }
  };

  const handleReviewItem = async (
    item: CollectedNews,
    decision: 'validated' | 'rejected' | 'needs_verification',
  ) => {
    if (!userProfile) return;
    setBusy(true);
    try {
      await recordEditorialReview(
        item.id,
        userProfile.uid,
        userProfile.email,
        decision,
        decision === 'validated'
          ? 'Validé pour rédaction de brouillon.'
          : decision === 'needs_verification'
            ? 'Vérification complémentaire demandée.'
            : 'Écarté par la rédaction.',
      );

      if (decision === 'validated') {
        const cat = categories.find((c) => c.id === item.detectedCategory) || categories[0];
        setArtTitle(item.suggestedTitle);
        setArtSubtitle(item.aiSummary);
        setArtSummary(item.aiSummary);
        setArtCategory(cat.id);
        setArtSourceName(item.sourceName);
        setArtSourceUrl(item.originalUrl);
        setArtStatus('draft');
        setArtDemo(false);
        setEditingArticleId(null);
        setArtBody(
          `## Contexte vérifié\nSynthèse initiale basée sur la dépêche de ${item.sourceName}. À compléter et relire avant publication.`,
        );
        setTab('articles');
      }
      await loadAdminData();
      showToast('Décision éditoriale journalisée.');
    } catch {
      setErrorMsg('Impossible de mettre à jour cette fiche.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddSource = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !srcName.trim() || !srcUrl.trim()) return;
    setBusy(true);
    try {
      await saveSourceAdmin({
        name: srcName.trim(),
        url: srcUrl.trim(),
        categoryId: srcCat,
        sourceType: 'rss',
        active: true,
        fetchIntervalMinutes: 60,
        itemsCollected: 0,
      });
      setSrcName('');
      setSrcUrl('');
      await loadAdminData();
      showToast('Source RSS ajoutée.');
    } catch {
      setErrorMsg("Impossible d'ajouter cette source.");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveDecision = async (e: FormEvent) => {
    e.preventDefault();
    if (!decTitle.trim() || !decOrg.trim() || !decSummary.trim()) return;
    setBusy(true);
    try {
      await saveDecision({
        title: decTitle.trim(),
        organization: decOrg.trim(),
        region: decRegion.trim(),
        decisionType: decType.trim(),
        announcedAt: decAnnounced,
        effectiveDate: decEffective.trim(),
        summary: decSummary.trim(),
        affectedEntities: decAffected.trim() || 'Entreprises et utilisateurs du numérique',
        consequences: decConsequences.trim() || 'À évaluer selon le texte final.',
        officialSourceName: decSourceName.trim() || decOrg.trim(),
        officialSourceUrl: decSourceUrl.trim(),
        status: decStatus,
        isDemo: false,
        updatedAt: new Date().toISOString(),
      });
      setDecTitle('');
      setDecOrg('');
      setDecSummary('');
      setDecAffected('');
      setDecConsequences('');
      setDecSourceName('');
      setDecSourceUrl('');
      await onDataRefresh();
      showToast('Décision technologique enregistrée.');
    } catch {
      setErrorMsg("Impossible d'enregistrer cette décision.");
    } finally {
      setBusy(false);
    }
  };

  // Auth Gate
  if (!authReady) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center text-sm text-slate-500">
        Vérification de la session...
      </div>
    );
  }

  if (!userProfile) {
    return (
      <main className="max-w-md mx-auto px-6 py-24">
        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1628] p-8 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] dark:text-[#60A5FA]">
            Accès restreint
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#0A1628] dark:text-white">
            Espace rédaction & Administration
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Connectez-vous avec votre compte Google autorisé pour gérer les articles,
            valider les dépêches RSS, suivre les décisions et piloter la newsletter.
          </p>
          <button
            onClick={() => signInWithGoogle()}
            className="w-full py-3 text-sm font-medium bg-[#0A1628] dark:bg-[#2563EB] text-white hover:opacity-90 transition-opacity cursor-pointer"
          >
            Se connecter avec Google
          </button>
        </div>
      </main>
    );
  }

  if (!isStaff) {
    return (
      <main className="max-w-lg mx-auto px-6 py-24">
        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1628] p-8 space-y-4">
          <h1 className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-white">
            Autorisation éditoriale requise
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Votre compte ({userProfile.email}) dispose actuellement du rôle{' '}
            <strong>{userProfile.role}</strong>. Demandez à l’administrateur de vous
            attribuer un rôle de rédaction (journaliste, rédacteur, éditeur ou admin).
          </p>
          <button
            onClick={() => logOut()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Se déconnecter
          </button>
        </div>
      </main>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: 'stats', label: 'Statistiques' },
    { id: 'articles', label: 'Articles' },
    { id: 'validation', label: `Validation (${collected.filter((c) => c.status === 'pending').length})` },
    { id: 'sources', label: 'Sources & RSS' },
    { id: 'assistant', label: 'Assistant IA' },
    { id: 'decisions', label: 'Décisions Tech' },
    ...(isAdmin ? [{ id: 'community' as AdminTab, label: 'Abonnés & Équipe' }] : []),
  ];

  const totalViews = (adminArticles.length ? adminArticles : publicArticles).reduce(
    (s, a) => s + a.viewsCount,
    0,
  );

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 min-h-screen space-y-8">
      {/* Studio Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] dark:text-[#60A5FA] mb-1">
            Studio éditorial · Rôle : {userProfile.role}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0A1628] dark:text-white">
            Administration STRONG MEDIATECH
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin && (
            <button
              onClick={handleSeed}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-slate-100 hover:border-[#2563EB] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Database className="w-3.5 h-3.5" />
              Initialiser la démo
            </button>
          )}
          <button
            onClick={() => logOut()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-red-600 cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            Déconnexion
          </button>
        </div>
      </header>

      {/* Feedback */}
      {notice && (
        <div className="px-4 py-3 text-xs font-medium border border-[#2563EB]/40 bg-[#2563EB]/10 text-[#1D4ED8] dark:text-[#93C5FD]">
          {notice}
        </div>
      )}
      {errorMsg && (
        <div className="px-4 py-3 text-xs font-medium border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300">
          {errorMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-900">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === t.id
                ? 'bg-white dark:bg-[#0A1628] text-[#0A1628] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-[#0A1628] dark:hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ─── TAB: STATISTIQUES ─── */}
      {tab === 'stats' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1628] divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
            <div className="p-6">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Articles en base</p>
              <p className="font-serif text-3xl font-semibold text-[#0A1628] dark:text-white tabular-nums">
                {adminArticles.length}
              </p>
            </div>
            <div className="p-6">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Lectures cumulées</p>
              <p className="font-serif text-3xl font-semibold text-[#0A1628] dark:text-white tabular-nums">
                {totalViews.toLocaleString('fr-FR')}
              </p>
            </div>
            <div className="p-6">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">En attente de validation</p>
              <p className="font-serif text-3xl font-semibold text-[#0A1628] dark:text-white tabular-nums">
                {collected.filter((c) => c.status === 'pending').length}
              </p>
            </div>
            <div className="p-6">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Abonnés newsletter</p>
              <p className="font-serif text-3xl font-semibold text-[#0A1628] dark:text-white tabular-nums">
                {isAdmin ? subscribers.filter((s) => s.status === 'active').length : '—'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1628] p-6">
              <h2 className="font-serif text-xl font-semibold text-[#0A1628] dark:text-white mb-1">
                Évolution de l’audience
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
                Lecteurs uniques et pages vues (données de référence 7 jours).
              </p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#64748b" />
                    <YAxis tick={{ fontSize: 11 }} stroke="#64748b" />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="pageviews"
                      name="Pages vues"
                      stroke="#2563EB"
                      fill="#2563EB"
                      fillOpacity={0.14}
                    />
                    <Area
                      type="monotone"
                      dataKey="readers"
                      name="Lecteurs"
                      stroke="#0A1628"
                      fill="#0A1628"
                      fillOpacity={0.08}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1628] p-6">
              <h2 className="font-serif text-xl font-semibold text-[#0A1628] dark:text-white mb-1">
                Répartition par rubrique
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
                Nombre d’articles indexés dans chaque section éditoriale.
              </p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#64748b" />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="#64748b" />
                    <Tooltip />
                    <Bar dataKey="articles" name="Articles" fill="#2563EB" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB: ARTICLES CRUD ─── */}
      {tab === 'articles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleSaveArticle} className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-white">
                {editingArticleId ? 'Modifier l’article' : 'Nouvel article'}
              </h2>
              {editingArticleId && (
                <button
                  type="button"
                  onClick={resetArticleForm}
                  className="text-xs text-slate-500 hover:text-[#2563EB] cursor-pointer"
                >
                  Nouveau brouillon
                </button>
              )}
            </div>

            <input
              type="text"
              required
              value={artTitle}
              onChange={(e) => setArtTitle(e.target.value)}
              placeholder="Titre principal"
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
            />
            <input
              type="text"
              value={artSubtitle}
              onChange={(e) => setArtSubtitle(e.target.value)}
              placeholder="Sous-titre explicatif"
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={artCategory}
                onChange={(e) => setArtCategory(e.target.value)}
                className="px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                value={artAuthor}
                onChange={(e) => setArtAuthor(e.target.value)}
                className="px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
              >
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
              <select
                value={artStatus}
                onChange={(e) => setArtStatus(e.target.value as ArticleStatus)}
                className="px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
              >
                <option value="draft">Brouillon</option>
                <option value="review">En révision</option>
                <option value="scheduled">Programmé</option>
                <option value="published">Publié</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={artCover}
                onChange={(e) => setArtCover(e.target.value)}
                className="sm:col-span-2 px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
              >
                {IMAGE_PRESETS.map((p) => (
                  <option key={p.value} value={p.value}>
                    Couverture : {p.label}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                max={60}
                value={artReadTime}
                onChange={(e) => setArtReadTime(Number(e.target.value))}
                placeholder="Minutes"
                className="px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white tabular-nums"
              />
            </div>

            <textarea
              required
              rows={2}
              value={artSummary}
              onChange={(e) => setArtSummary(e.target.value)}
              placeholder="Introduction / résumé éditorial"
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
            />
            <textarea
              rows={7}
              value={artBody}
              onChange={(e) => setArtBody(e.target.value)}
              placeholder="Corps de l'article (utilisez « ## Intertitre » suivi d'un saut de ligne, puis séparez les paragraphes par une ligne vide)"
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
            />
            <textarea
              rows={3}
              value={artTakeaways}
              onChange={(e) => setArtTakeaways(e.target.value)}
              placeholder="Ce qu'il faut retenir (un point par ligne, 3 à 5 points)"
              className="w-full px-3.5 py-2.5 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
            />
            <textarea
              rows={2}
              value={artImpact}
              onChange={(e) => setArtImpact(e.target.value)}
              placeholder="Quel impact pour le secteur Tech ? (optionnel, recommandé pour les décisions)"
              className="w-full px-3.5 py-2.5 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={artSourceName}
                onChange={(e) => setArtSourceName(e.target.value)}
                placeholder="Nom de la source principale"
                className="px-3.5 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
              />
              <input
                type="url"
                value={artSourceUrl}
                onChange={(e) => setArtSourceUrl(e.target.value)}
                placeholder="https://source-officielle.com/..."
                className="px-3.5 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600 dark:text-slate-300">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={artFeatured}
                  onChange={(e) => setArtFeatured(e.target.checked)}
                />
                Mettre à la une
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={artDemo}
                  onChange={(e) => setArtDemo(e.target.checked)}
                />
                Identifier comme contenu de démonstration
              </label>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="px-6 py-2.5 text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white disabled:opacity-60 cursor-pointer"
            >
              {busy ? 'Enregistrement...' : editingArticleId ? 'Mettre à jour' : 'Enregistrer l’article'}
            </button>
          </form>

          <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 pt-6 lg:pt-0 lg:pl-6">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-4">
              Articles enregistrés ({adminArticles.length})
            </h3>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-[650px] overflow-y-auto">
              {adminArticles.length === 0 ? (
                <p className="py-6 text-xs text-slate-500">
                  Aucun article enregistré en base. Utilisez « Initialiser la démo » ou
                  créez un premier article ci-contre.
                </p>
              ) : (
                adminArticles.map((a) => (
                  <div key={a.id} className="py-4 space-y-2">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {a.categoryName} · <strong className="capitalize">{a.status}</strong>
                      {a.isFeatured ? ' · À la une' : ''}
                    </div>
                    <div className="text-sm font-medium text-[#0A1628] dark:text-slate-100 leading-snug">
                      {a.title}
                    </div>
                    <div className="flex items-center gap-3 text-xs pt-1">
                      <button
                        onClick={() => loadArticleForEdit(a)}
                        className="text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
                      >
                        Modifier
                      </button>
                      <button
                        onClick={async () => {
                          await deleteArticle(a.id);
                          await loadAdminData();
                          await onDataRefresh();
                          showToast('Article supprimé.');
                        }}
                        className="text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB: VALIDATION ÉDITORIALE ─── */}
      {tab === 'validation' && (
        <div className="space-y-6">
          <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-white">
              File de validation éditoriale
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Aucune dépêche collectée automatiquement n’est publiée sans validation humaine.
            </p>
          </div>

          {collected.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-8">
              La file est vide. Rendez-vous dans « Sources & RSS » pour collecter les
              dernières dépêches depuis vos flux autorisés.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {collected.map((item) => (
                <article key={item.id} className="py-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {item.sourceName} · {item.detectedCategory} · {item.freshnessLabel} ·{' '}
                      <strong className="capitalize text-[#0A1628] dark:text-slate-200">
                        {item.status.replace('_', ' ')}
                      </strong>
                    </span>
                    <a
                      href={item.originalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                    >
                      Source originale
                    </a>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#0A1628] dark:text-white">
                    {item.suggestedTitle}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                    {item.aiSummary}
                  </p>
                  {item.entities?.length > 0 && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Entités détectées : {item.entities.join(' · ')}
                    </p>
                  )}
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.reliabilityNote}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      onClick={() => handleReviewItem(item, 'validated')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#2563EB] text-white cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Valider → Brouillon
                    </button>
                    <button
                      onClick={() => handleReviewItem(item, 'needs_verification')}
                      className="px-3.5 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      À vérifier
                    </button>
                    <button
                      onClick={() => handleReviewItem(item, 'rejected')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-red-600 dark:text-red-400 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Rejeter
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── TAB: SOURCES & COLLECTE RSS ─── */}
      {tab === 'sources' && (
        <div className="space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-white">
                Sources surveillées & collecte RSS
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Récupération sécurisée côté serveur, déduplication automatique et synthèse
                en français avant validation humaine.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={enrichAi}
                onChange={(e) => setEnrichAi(e.target.checked)}
              />
              Synthèse IA automatique lors de la collecte
            </label>
          </div>

          {isAdmin && (
            <form onSubmit={handleAddSource} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input
                type="text"
                required
                value={srcName}
                onChange={(e) => setSrcName(e.target.value)}
                placeholder="Nom de la source (ex. TechCrunch)"
                className="sm:col-span-3 px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
              />
              <input
                type="url"
                required
                value={srcUrl}
                onChange={(e) => setSrcUrl(e.target.value)}
                placeholder="https://exemple.com/feed/"
                className="sm:col-span-5 px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
              />
              <select
                value={srcCat}
                onChange={(e) => setSrcCat(e.target.value)}
                className="sm:col-span-2 px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-4 py-2 text-xs font-medium bg-[#0A1628] dark:bg-[#2563EB] text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Ajouter
              </button>
            </form>
          )}

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
            {sources.map((src) => (
              <div
                key={src.id}
                className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#0A1628] dark:text-white">
                    {src.name}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      · {src.categoryId} · {src.active ? 'Active' : 'Désactivée'} ·{' '}
                      <span className="tabular-nums">{src.itemsCollected} collectées</span>
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 truncate">{src.url}</div>
                  {src.lastError && (
                    <div className="text-xs text-red-600 dark:text-red-400 mt-1">
                      Dernière erreur : {src.lastError}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => handleCollectSource(src)}
                    disabled={busy || !src.active}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#2563EB] text-white disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
                    Collecter
                  </button>
                  <button
                    onClick={async () => {
                      await saveSourceAdmin({ ...src, active: !src.active });
                      await loadAdminData();
                    }}
                    className="text-xs text-slate-600 dark:text-slate-300 hover:text-[#2563EB] cursor-pointer"
                  >
                    {src.active ? 'Désactiver' : 'Activer'}
                  </button>
                  {isAdmin && (
                    <button
                      onClick={async () => {
                        await deleteSourceAdmin(src.id);
                        await loadAdminData();
                      }}
                      className="text-slate-400 hover:text-red-500 cursor-pointer"
                      aria-label="Supprimer la source"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-3">
              Journal des automatisations ({logs.length})
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/70 text-xs">
              {logs.slice(0, 12).map((l) => (
                <div key={l.id} className="py-2.5 flex flex-wrap justify-between gap-2">
                  <span className="text-slate-700 dark:text-slate-300">
                    <strong className="uppercase">{l.status}</strong> · {l.summary}
                  </span>
                  <span className="text-slate-400 tabular-nums">
                    {formatFrenchDateTime(l.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB: ASSISTANT IA ─── */}
      {tab === 'assistant' && <AdminAiAssistant />}

      {/* ─── TAB: DÉCISIONS TECH ─── */}
      {tab === 'decisions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleSaveDecision} className="lg:col-span-6 space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
              Ajouter une décision technologique
            </h2>
            <input
              type="text"
              required
              value={decTitle}
              onChange={(e) => setDecTitle(e.target.value)}
              placeholder="Titre de la décision"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={decOrg}
                onChange={(e) => setDecOrg(e.target.value)}
                placeholder="Autorité / Organisation"
                className="px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
              />
              <input
                type="text"
                required
                value={decRegion}
                onChange={(e) => setDecRegion(e.target.value)}
                placeholder="Pays ou région"
                className="px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <select
                value={decStatus}
                onChange={(e) => setDecStatus(e.target.value as DecisionStatus)}
                className="px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
              >
                <option value="annoncée">Annoncée</option>
                <option value="adoptée">Adoptée</option>
                <option value="en vigueur">En vigueur</option>
                <option value="suspendue">Suspendue</option>
                <option value="contestée">Contestée</option>
              </select>
              <input
                type="date"
                value={decAnnounced}
                onChange={(e) => setDecAnnounced(e.target.value)}
                className="px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
              />
              <input
                type="text"
                value={decEffective}
                onChange={(e) => setDecEffective(e.target.value)}
                placeholder="Entrée en vigueur"
                className="px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
              />
            </div>
            <input
              type="text"
              value={decType}
              onChange={(e) => setDecType(e.target.value)}
              placeholder="Type (ex. Réglementation IA, Antitrust, Décision judiciaire)"
              className="w-full px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
            />
            <textarea
              required
              rows={3}
              value={decSummary}
              onChange={(e) => setDecSummary(e.target.value)}
              placeholder="Résumé factuel de la décision"
              className="w-full px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
            />
            <input
              type="text"
              value={decAffected}
              onChange={(e) => setDecAffected(e.target.value)}
              placeholder="Entreprises ou utilisateurs concernés"
              className="w-full px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
            />
            <textarea
              rows={2}
              value={decConsequences}
              onChange={(e) => setDecConsequences(e.target.value)}
              placeholder="Conséquences possibles"
              className="w-full px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={decSourceName}
                onChange={(e) => setDecSourceName(e.target.value)}
                placeholder="Nom de la source officielle"
                className="px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
              />
              <input
                type="url"
                value={decSourceUrl}
                onChange={(e) => setDecSourceUrl(e.target.value)}
                placeholder="https://..."
                className="px-3 py-2 text-xs bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2.5 text-sm font-medium bg-[#2563EB] text-white cursor-pointer"
            >
              Enregistrer la fiche
            </button>
          </form>

          <div className="lg:col-span-6 divide-y divide-slate-200 dark:divide-slate-800 border-t lg:border-t-0 pt-4 lg:pt-0">
            {publicDecisions.map((d) => (
              <div key={d.id} className="py-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>
                    {d.organization} · {d.region} · <strong className="capitalize">{d.status}</strong>
                  </span>
                  {isAdmin && (
                    <button
                      onClick={async () => {
                        await deleteDecision(d.id);
                        await onDataRefresh();
                      }}
                      className="text-red-600 hover:underline cursor-pointer"
                    >
                      Supprimer
                    </button>
                  )}
                </div>
                <p className="text-sm font-medium text-[#0A1628] dark:text-slate-100">
                  {d.title}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── TAB: ABONNÉS & ÉQUIPE ─── */}
      {tab === 'community' && isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-white">
              Abonnés newsletter ({subscribers.length})
            </h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
              {subscribers.length === 0 ? (
                <p className="py-6 text-xs text-slate-500">Aucun abonné enregistré.</p>
              ) : (
                subscribers.map((s) => (
                  <div key={s.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-medium text-[#0A1628] dark:text-white">{s.email}</div>
                      <div className="text-slate-500">
                        {s.frequency === 'daily' ? 'Quotidienne' : 'Hebdomadaire'} · {s.status}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={async () => {
                          await updateSubscriberStatusAdmin(
                            s.id,
                            s.status === 'active' ? 'unsubscribed' : 'active',
                            s.frequency,
                          );
                          await loadAdminData();
                        }}
                        className="text-[#2563EB] cursor-pointer"
                      >
                        {s.status === 'active' ? 'Désinscrire' : 'Réactiver'}
                      </button>
                      <button
                        onClick={async () => {
                          await deleteSubscriberAdmin(s.id);
                          await loadAdminData();
                        }}
                        className="text-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-white">
              Utilisateurs & rôles ({users.length})
            </h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
              {users.map((u) => (
                <div key={u.uid} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-medium text-[#0A1628] dark:text-white truncate">
                      {u.displayName}
                    </div>
                    <div className="text-slate-500 truncate">{u.email}</div>
                  </div>
                  <select
                    value={u.role}
                    onChange={async (e) => {
                      await updateUserRoleAdmin(u.uid, e.target.value as UserRole);
                      await loadAdminData();
                      showToast(`Rôle de ${u.displayName} mis à jour.`);
                    }}
                    className="px-2 py-1.5 bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white"
                  >
                    <option value="reader">Lecteur</option>
                    <option value="journalist">Journaliste</option>
                    <option value="writer">Rédacteur</option>
                    <option value="editor">Éditeur</option>
                    <option value="admin">Administrateur</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
