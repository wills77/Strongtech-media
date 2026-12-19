import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, BOOTSTRAPPED_ADMIN_EMAIL } from './firebase.ts';
import {
  DEMO_ARTICLES,
  DEMO_DECISIONS,
  INITIAL_ANALYTICS,
  INITIAL_AUTHORS,
  INITIAL_CATEGORIES,
  INITIAL_SOURCES,
  slugify,
} from './seedData.ts';
import type {
  AnalyticsSnapshot,
  Article,
  Author,
  AutomationLog,
  Bookmark,
  Category,
  CollectedNews,
  CommentItem,
  EditorialReview,
  NewsletterSubscriber,
  Source,
  TechnologyDecision,
  UserProfile,
  UserRole,
} from '../types.ts';

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  return (cleaned || `item-${Date.now()}`).slice(0, 120);
}

function makeDocId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// ─── User Profile & RBAC ───
export async function syncUserProfile(
  uid: string,
  email: string,
  displayName: string,
): Promise<UserProfile> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const role: UserRole =
      email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() ? 'admin' : 'reader';
    const profile: UserProfile = {
      uid,
      email: email.slice(0, 200),
      displayName: (displayName || email.split('@')[0] || 'Lecteur').slice(0, 120),
      role,
      createdAt: new Date().toISOString(),
    };
    await setDoc(ref, profile);
    return profile;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function listUsersAdmin(): Promise<UserProfile[]> {
  try {
    const q = query(collection(db, 'users'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'users');
  }
}

export async function updateUserRoleAdmin(uid: string, role: UserRole): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid), { role });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

// ─── Public Catalog Reads ───
export async function fetchPublishedArticles(): Promise<Article[]> {
  try {
    const q = query(
      collection(db, 'articles'),
      where('status', '==', 'published'),
      limit(60),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...(d.data() as Omit<Article, 'id'>), id: d.id }))
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'articles');
  }
}

export async function fetchAllArticlesAdmin(): Promise<Article[]> {
  try {
    const q = query(collection(db, 'articles'), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...(d.data() as Omit<Article, 'id'>), id: d.id }))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'articles');
  }
}

export async function fetchCategories(): Promise<Category[]> {
  try {
    const q = query(collection(db, 'categories'), orderBy('order', 'asc'), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Category);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'categories');
  }
}

export async function fetchAuthors(): Promise<Author[]> {
  try {
    const q = query(collection(db, 'authors'), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Author);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'authors');
  }
}

export async function fetchDecisions(): Promise<TechnologyDecision[]> {
  try {
    const q = query(collection(db, 'technology_decisions'), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...(d.data() as Omit<TechnologyDecision, 'id'>), id: d.id }))
      .sort((a, b) => new Date(b.announcedAt).getTime() - new Date(a.announcedAt).getTime());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'technology_decisions');
  }
}

export async function fetchAnalytics(): Promise<AnalyticsSnapshot[]> {
  try {
    const q = query(collection(db, 'analytics'), limit(30));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...(d.data() as Omit<AnalyticsSnapshot, 'id'>), id: d.id }))
      .sort((a, b) => a.id.localeCompare(b.id));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'analytics');
  }
}

// ─── Article CRUD ───
export async function saveArticle(article: Omit<Article, 'id'> & { id?: string }): Promise<string> {
  const id = sanitizeId(article.id || `${slugify(article.title).slice(0, 48)}-${Date.now().toString(36)}`);
  const now = new Date().toISOString();
  const payload = {
    slug: slugify(article.slug || article.title).slice(0, 150),
    title: article.title.trim().slice(0, 240),
    subtitle: (article.subtitle || '').trim().slice(0, 500),
    categoryId: sanitizeId(article.categoryId),
    categoryName: article.categoryName.slice(0, 100),
    tags: (article.tags || []).map((t) => String(t).trim().slice(0, 40)).filter(Boolean).slice(0, 10),
    coverImage: (article.coverImage || '').trim().slice(0, 600),
    imageCaption: (article.imageCaption || '').trim().slice(0, 300),
    authorId: sanitizeId(article.authorId || 'redaction-strong'),
    authorName: (article.authorName || 'Rédaction STRONG MEDIATECH').slice(0, 120),
    summary: article.summary.trim().slice(0, 800),
    keyTakeaways: (article.keyTakeaways || []).map((k) => k.trim().slice(0, 300)).filter(Boolean).slice(0, 6),
    impactAnalysis: (article.impactAnalysis || '').trim().slice(0, 1600),
    bodyParagraphs: (article.bodyParagraphs || []).slice(0, 20),
    sources: (article.sources || []).slice(0, 12),
    readTimeMinutes: Math.max(1, Math.min(120, Number(article.readTimeMinutes) || 4)),
    status: article.status,
    isFeatured: Boolean(article.isFeatured),
    isDecisionRelated: Boolean(article.isDecisionRelated),
    isDemo: Boolean(article.isDemo),
    viewsCount: Math.max(0, Number(article.viewsCount) || 0),
    publishedAt: article.publishedAt || now,
    updatedAt: now,
  };
  try {
    await setDoc(doc(db, 'articles', id), payload);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `articles/${id}`);
  }
}

export async function deleteArticle(articleId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'articles', articleId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `articles/${articleId}`);
  }
}

// ─── Technology Decisions CRUD ───
export async function saveDecision(
  decision: Omit<TechnologyDecision, 'id'> & { id?: string },
): Promise<string> {
  const id = sanitizeId(decision.id || makeDocId('dec'));
  const payload = {
    title: decision.title.trim().slice(0, 240),
    organization: decision.organization.trim().slice(0, 160),
    region: decision.region.trim().slice(0, 120),
    decisionType: decision.decisionType.trim().slice(0, 100),
    announcedAt: decision.announcedAt.slice(0, 40),
    effectiveDate: (decision.effectiveDate || '').slice(0, 80),
    summary: decision.summary.trim().slice(0, 1200),
    affectedEntities: decision.affectedEntities.trim().slice(0, 500),
    consequences: decision.consequences.trim().slice(0, 1200),
    officialSourceName: decision.officialSourceName.trim().slice(0, 160),
    officialSourceUrl: (decision.officialSourceUrl || '').trim().slice(0, 600),
    status: decision.status,
    isDemo: Boolean(decision.isDemo),
    updatedAt: new Date().toISOString(),
  };
  try {
    await setDoc(doc(db, 'technology_decisions', id), payload);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `technology_decisions/${id}`);
  }
}

export async function deleteDecision(decisionId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'technology_decisions', decisionId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `technology_decisions/${decisionId}`);
  }
}

// ─── Comments ───
export async function fetchComments(articleId: string): Promise<CommentItem[]> {
  try {
    const q = query(collection(db, 'articles', articleId, 'comments'), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...(d.data() as Omit<CommentItem, 'id'>), id: d.id }))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `articles/${articleId}/comments`);
  }
}

export async function addComment(
  articleId: string,
  authorUid: string,
  authorName: string,
  content: string,
): Promise<CommentItem> {
  const id = makeDocId('cmt');
  const item: Omit<CommentItem, 'id'> = {
    authorUid,
    authorName: authorName.slice(0, 120),
    content: content.trim().slice(0, 1200),
    createdAt: new Date().toISOString(),
  };
  try {
    await setDoc(doc(db, 'articles', articleId, 'comments', id), item);
    return { ...item, id };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `articles/${articleId}/comments/${id}`);
  }
}

export async function deleteComment(articleId: string, commentId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'articles', articleId, 'comments', commentId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `articles/${articleId}/comments/${commentId}`);
  }
}

// ─── Bookmarks ───
export async function fetchUserBookmarks(uid: string): Promise<Bookmark[]> {
  try {
    const q = query(collection(db, 'users', uid, 'bookmarks'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Bookmark);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `users/${uid}/bookmarks`);
  }
}

export async function toggleUserBookmark(
  uid: string,
  article: Article,
  currentlySaved: boolean,
): Promise<void> {
  const ref = doc(db, 'users', uid, 'bookmarks', sanitizeId(article.id));
  try {
    if (currentlySaved) {
      await deleteDoc(ref);
    } else {
      const payload: Bookmark = {
        articleId: sanitizeId(article.id),
        title: article.title.slice(0, 240),
        categoryName: article.categoryName.slice(0, 100),
        coverImage: (article.coverImage || '').slice(0, 600),
        savedAt: new Date().toISOString(),
      };
      await setDoc(ref, payload);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/bookmarks/${article.id}`);
  }
}

// ─── Newsletter Subscribers ───
export async function subscribeNewsletter(
  email: string,
  frequency: 'daily' | 'weekly',
): Promise<void> {
  const cleanEmail = email.trim().toLowerCase().slice(0, 200);
  const subId = makeDocId('sub');
  try {
    await setDoc(doc(db, 'newsletter_subscribers', subId), {
      email: cleanEmail,
      frequency,
      status: 'active',
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `newsletter_subscribers/${subId}`);
  }
}

export async function fetchSubscribersAdmin(): Promise<NewsletterSubscriber[]> {
  try {
    const q = query(collection(db, 'newsletter_subscribers'), limit(200));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...(d.data() as Omit<NewsletterSubscriber, 'id'>), id: d.id }))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'newsletter_subscribers');
  }
}

export async function updateSubscriberStatusAdmin(
  subId: string,
  status: 'active' | 'unsubscribed',
  frequency: 'daily' | 'weekly',
): Promise<void> {
  try {
    await updateDoc(doc(db, 'newsletter_subscribers', subId), { status, frequency });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `newsletter_subscribers/${subId}`);
  }
}

export async function deleteSubscriberAdmin(subId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'newsletter_subscribers', subId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `newsletter_subscribers/${subId}`);
  }
}

// ─── Sources, Collected News, Reviews & Logs ───
export async function fetchSourcesAdmin(): Promise<Source[]> {
  try {
    const q = query(collection(db, 'sources'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<Source, 'id'>), id: d.id }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'sources');
  }
}

export async function saveSourceAdmin(source: Omit<Source, 'id'> & { id?: string }): Promise<string> {
  const id = sanitizeId(source.id || makeDocId('src'));
  const payload = {
    name: source.name.trim().slice(0, 140),
    url: source.url.trim().slice(0, 500),
    categoryId: sanitizeId(source.categoryId),
    sourceType: source.sourceType,
    active: Boolean(source.active),
    fetchIntervalMinutes: Math.max(15, Math.min(1440, Number(source.fetchIntervalMinutes) || 60)),
    lastFetchedAt: source.lastFetchedAt || '',
    lastError: (source.lastError || '').slice(0, 500),
    itemsCollected: Math.max(0, Number(source.itemsCollected) || 0),
  };
  try {
    await setDoc(doc(db, 'sources', id), payload);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `sources/${id}`);
  }
}

export async function deleteSourceAdmin(sourceId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'sources', sourceId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `sources/${sourceId}`);
  }
}

export async function fetchCollectedNewsAdmin(): Promise<CollectedNews[]> {
  try {
    const q = query(collection(db, 'collected_news'), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...(d.data() as Omit<CollectedNews, 'id'>), id: d.id }))
      .sort((a, b) => new Date(b.collectedAt).getTime() - new Date(a.collectedAt).getTime());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'collected_news');
  }
}

export async function saveCollectedNewsItem(item: Omit<CollectedNews, 'id'>): Promise<string> {
  const id = sanitizeId(`cn-${item.dedupeKey.slice(0, 28)}`);
  try {
    const ref = doc(db, 'collected_news', id);
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) return ''; // Deduplication guard
    await setDoc(ref, {
      originalTitle: item.originalTitle.slice(0, 300),
      suggestedTitle: item.suggestedTitle.slice(0, 240),
      originalUrl: item.originalUrl.slice(0, 600),
      sourceName: item.sourceName.slice(0, 140),
      detectedCategory: item.detectedCategory.slice(0, 80),
      aiSummary: item.aiSummary.slice(0, 1200),
      entities: (item.entities || []).slice(0, 12),
      reliabilityNote: (item.reliabilityNote || '').slice(0, 300),
      freshnessLabel: (item.freshnessLabel || '').slice(0, 80),
      dedupeKey: item.dedupeKey.slice(0, 160),
      status: item.status,
      reviewerNotes: (item.reviewerNotes || '').slice(0, 600),
      publishedAt: item.publishedAt.slice(0, 64),
      collectedAt: item.collectedAt.slice(0, 64),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `collected_news/${id}`);
  }
}

export async function recordEditorialReview(
  itemId: string,
  reviewerUid: string,
  reviewerEmail: string,
  decision: 'validated' | 'rejected' | 'needs_verification',
  notes: string,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'collected_news', itemId), {
      status: decision,
      reviewerNotes: notes.slice(0, 600),
    });
    const revId = makeDocId('rev');
    const review: Omit<EditorialReview, 'id'> = {
      collectedNewsId: sanitizeId(itemId),
      reviewerUid: sanitizeId(reviewerUid),
      reviewerEmail: reviewerEmail.slice(0, 200),
      decision,
      notes: notes.slice(0, 800),
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'editorial_reviews', revId), review);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `collected_news/${itemId}`);
  }
}

export async function fetchAutomationLogsAdmin(): Promise<AutomationLog[]> {
  try {
    const q = query(collection(db, 'automation_logs'), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...(d.data() as Omit<AutomationLog, 'id'>), id: d.id }))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'automation_logs');
  }
}

export async function addAutomationLog(log: Omit<AutomationLog, 'id'>): Promise<void> {
  const id = makeDocId('log');
  try {
    await setDoc(doc(db, 'automation_logs', id), {
      jobType: log.jobType,
      status: log.status,
      summary: log.summary.slice(0, 600),
      itemsProcessed: Math.max(0, Math.min(10000, Number(log.itemsProcessed) || 0)),
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `automation_logs/${id}`);
  }
}

// ─── Explicit One-Click Admin Seed (never runs automatically on mount) ───
export async function seedInitialEditorialDatabase(): Promise<{ count: number }> {
  try {
    const batch = writeBatch(db);
    let count = 0;

    for (const cat of INITIAL_CATEGORIES) {
      batch.set(doc(db, 'categories', cat.id), cat);
      count++;
    }
    for (const authDoc of INITIAL_AUTHORS) {
      batch.set(doc(db, 'authors', authDoc.id), authDoc);
      count++;
    }
    for (const art of DEMO_ARTICLES) {
      const { id, ...rest } = art;
      batch.set(doc(db, 'articles', id), rest);
      count++;
    }
    for (const dec of DEMO_DECISIONS) {
      const { id, ...rest } = dec;
      batch.set(doc(db, 'technology_decisions', id), rest);
      count++;
    }
    for (const src of INITIAL_SOURCES) {
      const { id, ...rest } = src;
      batch.set(doc(db, 'sources', id), rest);
      count++;
    }
    for (const stat of INITIAL_ANALYTICS) {
      const { id, ...rest } = stat;
      batch.set(doc(db, 'analytics', id), rest);
      count++;
    }

    await batch.commit();
    return { count };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'batch_seed');
  }
}
