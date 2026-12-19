export type UserRole = 'admin' | 'editor' | 'writer' | 'journalist' | 'reader';

export type ArticleStatus = 'draft' | 'review' | 'scheduled' | 'published';

export type DecisionStatus = 'annoncée' | 'adoptée' | 'en vigueur' | 'suspendue' | 'contestée';

export type CollectedStatus = 'pending' | 'needs_verification' | 'validated' | 'rejected';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: string;
}

export interface Author {
  id: string;
  name: string;
  roleTitle: string;
  bio: string;
  specialty: string;
  initials: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  order: number;
}

export interface ArticleSection {
  heading: string;
  body: string;
}

export interface ArticleSource {
  name: string;
  url: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  categoryId: string;
  categoryName: string;
  tags: string[];
  coverImage: string;
  imageCaption?: string;
  authorId: string;
  authorName: string;
  summary: string;
  keyTakeaways: string[];
  impactAnalysis?: string;
  bodyParagraphs: ArticleSection[];
  sources: ArticleSource[];
  readTimeMinutes: number;
  status: ArticleStatus;
  isFeatured: boolean;
  isDecisionRelated?: boolean;
  isDemo: boolean;
  viewsCount: number;
  publishedAt: string;
  updatedAt: string;
}

export interface TechnologyDecision {
  id: string;
  title: string;
  organization: string;
  region: string;
  decisionType: string;
  announcedAt: string;
  effectiveDate?: string;
  summary: string;
  affectedEntities: string;
  consequences: string;
  officialSourceName: string;
  officialSourceUrl?: string;
  status: DecisionStatus;
  isDemo: boolean;
  updatedAt: string;
}

export interface Source {
  id: string;
  name: string;
  url: string;
  categoryId: string;
  sourceType: 'rss' | 'institution' | 'blog' | 'communiqué';
  active: boolean;
  fetchIntervalMinutes: number;
  lastFetchedAt?: string;
  lastError?: string;
  itemsCollected: number;
}

export interface CollectedNews {
  id: string;
  originalTitle: string;
  suggestedTitle: string;
  originalUrl: string;
  sourceName: string;
  detectedCategory: string;
  aiSummary: string;
  entities: string[];
  reliabilityNote: string;
  freshnessLabel: string;
  dedupeKey: string;
  status: CollectedStatus;
  reviewerNotes?: string;
  publishedAt: string;
  collectedAt: string;
}

export interface EditorialReview {
  id: string;
  collectedNewsId: string;
  reviewerUid: string;
  reviewerEmail: string;
  decision: 'validated' | 'rejected' | 'needs_verification';
  notes?: string;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  frequency: 'daily' | 'weekly';
  status: 'active' | 'unsubscribed';
  createdAt: string;
}

export interface CommentItem {
  id: string;
  authorUid: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface Bookmark {
  articleId: string;
  title: string;
  categoryName: string;
  coverImage: string;
  savedAt: string;
}

export interface AutomationLog {
  id: string;
  jobType: 'rss_collect' | 'ai_summarize' | 'ai_translate' | 'decision_scan';
  status: 'success' | 'partial' | 'error';
  summary: string;
  itemsProcessed: number;
  createdAt: string;
}

export interface AnalyticsSnapshot {
  id: string;
  date: string;
  readers: number;
  pageviews: number;
  aiReads: number;
  africaReads: number;
}

export type AppView =
  | { type: 'home' }
  | { type: 'category'; categoryId: string }
  | { type: 'article'; articleId: string }
  | { type: 'decisions' }
  | { type: 'author'; authorId: string }
  | { type: 'favorites' }
  | { type: 'about' }
  | { type: 'admin' };
