import express, { type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import dns from 'dns/promises';
import net from 'net';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { XMLParser } from 'fast-xml-parser';

dotenv.config();

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

// Shared Gemini client (server-side only)
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// ─── SSRF Safeguards for RSS Fetching ───
function isBlockedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4) return true;
    const [a, b] = parts;
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower === '::1' || lower === '::') return true;
    if (lower.startsWith('fc') || lower.startsWith('fd')) return true;
    if (lower.startsWith('fe80')) return true;
    if (lower.startsWith('::ffff:')) {
      return isBlockedIp(lower.replace('::ffff:', ''));
    }
    return false;
  }
  return true;
}

async function assertSafeExternalUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('URL invalide.');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Seuls les protocoles HTTP et HTTPS sont autorisés.');
  }
  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    throw new Error('Port réseau non autorisé.');
  }
  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal')
  ) {
    throw new Error('Hôte interne interdit.');
  }
  if (net.isIP(hostname) !== 0) {
    if (isBlockedIp(hostname)) {
      throw new Error('Adresse IP privée ou réservée interdite.');
    }
    return parsed;
  }
  const records = await dns.lookup(hostname, { all: true });
  if (!records.length) {
    throw new Error('Impossible de résoudre le nom de domaine.');
  }
  for (const rec of records) {
    if (isBlockedIp(rec.address)) {
      throw new Error('La destination résout vers une adresse interne interdite.');
    }
  }
  return parsed;
}

function stripHtml(input: string): string {
  return String(input || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeSafeUrl(raw: string): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  try {
    const u = new URL(s);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString().slice(0, 600);
  } catch {
    return '';
  }
  return '';
}

function makeDedupeKey(url: string, title: string): string {
  return crypto
    .createHash('sha256')
    .update(`${url.toLowerCase().trim()}|${title.toLowerCase().trim()}`)
    .digest('hex')
    .slice(0, 32);
}

interface ParsedFeedItem {
  originalTitle: string;
  originalUrl: string;
  publishedAt: string;
  excerpt: string;
  dedupeKey: string;
}

function extractFeedItems(xmlText: string, maxItems = 8): ParsedFeedItem[] {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    processEntities: false,
    trimValues: true,
  });
  const doc = parser.parse(xmlText);
  const rawItems: Array<Record<string, unknown>> = [];

  if (doc?.rss?.channel?.item) {
    const list = Array.isArray(doc.rss.channel.item)
      ? doc.rss.channel.item
      : [doc.rss.channel.item];
    rawItems.push(...list);
  } else if (doc?.feed?.entry) {
    const list = Array.isArray(doc.feed.entry) ? doc.feed.entry : [doc.feed.entry];
    rawItems.push(...list);
  }

  const results: ParsedFeedItem[] = [];
  for (const item of rawItems.slice(0, maxItems)) {
    const titleRaw =
      typeof item.title === 'object' && item.title !== null && '#text' in item.title
        ? String((item.title as Record<string, unknown>)['#text'])
        : String(item.title || '');
    const originalTitle = stripHtml(titleRaw).slice(0, 300);
    if (!originalTitle) continue;

    let linkStr = '';
    if (typeof item.link === 'string') {
      linkStr = item.link;
    } else if (Array.isArray(item.link)) {
      const alt = item.link.find(
        (l) => typeof l === 'object' && l !== null && l['@_rel'] === 'alternate',
      );
      const picked = alt || item.link[0];
      linkStr =
        typeof picked === 'string'
          ? picked
          : picked && typeof picked === 'object' && '@_href' in picked
            ? String((picked as Record<string, unknown>)['@_href'])
            : '';
    } else if (item.link && typeof item.link === 'object' && '@_href' in item.link) {
      linkStr = String((item.link as Record<string, unknown>)['@_href']);
    }
    const originalUrl = sanitizeSafeUrl(linkStr);
    if (!originalUrl) continue;

    const descRaw = item.description ?? item.summary ?? item['content:encoded'] ?? item.content ?? '';
    const descStr =
      typeof descRaw === 'object' && descRaw !== null && '#text' in descRaw
        ? String((descRaw as Record<string, unknown>)['#text'])
        : String(descRaw || '');
    const excerpt = stripHtml(descStr).slice(0, 900);

    const dateRaw = item.pubDate ?? item.published ?? item.updated ?? item['dc:date'] ?? '';
    const parsedDate = dateRaw ? new Date(String(dateRaw)) : null;
    const publishedAt =
      parsedDate && !Number.isNaN(parsedDate.getTime())
        ? parsedDate.toISOString()
        : new Date().toISOString();

    results.push({
      originalTitle,
      originalUrl,
      publishedAt,
      excerpt,
      dedupeKey: makeDedupeKey(originalUrl, originalTitle),
    });
  }
  return results;
}

function classifyFreshness(isoDate: string): string {
  const ageHours = (Date.now() - new Date(isoDate).getTime()) / 3_600_000;
  if (Number.isNaN(ageHours)) return 'Date à vérifier';
  if (ageHours <= 6) return 'Très récent (< 6h)';
  if (ageHours <= 24) return 'Publié aujourd’hui';
  if (ageHours <= 72) return 'Récent (< 3 jours)';
  return 'Archive (> 3 jours)';
}

// ─── SEO Endpoints ───
app.get('/robots.txt', (_req: Request, res: Response) => {
  const base = (process.env.APP_URL || '').replace(/\/$/, '');
  const lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    base ? `Sitemap: ${base}/sitemap.xml` : '',
  ].filter(Boolean);
  res.type('text/plain').send(lines.join('\n') + '\n');
});

app.get('/sitemap.xml', (_req: Request, res: Response) => {
  const base = (process.env.APP_URL || 'https://strong-mediatech.example').replace(/\/$/, '');
  const today = new Date().toISOString().slice(0, 10);
  const routes = [
    '/',
    '/?view=category&cat=ia',
    '/?view=category&cat=actualites-tech',
    '/?view=category&cat=entreprises-tech',
    '/?view=category&cat=decisions-regulations',
    '/?view=category&cat=afrique-tech',
    '/?view=category&cat=science-innovation',
    '/?view=decisions',
    '/?view=about',
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) => `  <url>
    <loc>${base}${r.replace(/&/g, '&amp;')}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>hourly</changefreq>
  </url>`,
  )
  .join('\n')}
</urlset>`;
  res.type('application/xml').send(xml);
});

// ─── RSS Collection & AI Synthesis ───
app.post('/api/rss/collect', async (req: Request, res: Response) => {
  const { sourceName, sourceUrl, categoryId, enrichWithAi } = req.body ?? {};
  if (typeof sourceUrl !== 'string' || typeof sourceName !== 'string') {
    res.status(400).json({ error: 'sourceName et sourceUrl sont requis.' });
    return;
  }

  try {
    const safeUrl = await assertSafeExternalUrl(sourceUrl);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(safeUrl.toString(), {
      signal: controller.signal,
      headers: {
        'User-Agent': 'STRONG-MEDIATECH-FeedCollector/1.0',
        Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml',
      },
      redirect: 'follow',
    });
    clearTimeout(timer);

    if (!response.ok) {
      res.status(502).json({ error: `La source a répondu avec le statut HTTP ${response.status}.` });
      return;
    }

    const contentLength = Number(response.headers.get('content-length') || 0);
    if (contentLength > 2 * 1024 * 1024) {
      res.status(413).json({ error: 'Flux RSS trop volumineux (> 2 Mo).' });
      return;
    }

    const xml = (await response.text()).slice(0, 2 * 1024 * 1024);
    const items = extractFeedItems(xml, 6);
    if (!items.length) {
      res.json({ items: [], message: 'Aucun article RSS/Atom exploitable trouvé dans ce flux.' });
      return;
    }

    const nowIso = new Date().toISOString();
    let enriched = items.map((item) => ({
      originalTitle: item.originalTitle,
      suggestedTitle: item.originalTitle.slice(0, 240),
      originalUrl: item.originalUrl,
      sourceName: sourceName.slice(0, 140),
      detectedCategory: typeof categoryId === 'string' && categoryId ? categoryId : 'actualites-tech',
      aiSummary: item.excerpt
        ? item.excerpt.slice(0, 600)
        : `Dépêche récupérée depuis ${sourceName}. Vérification éditoriale requise avant publication.`,
      entities: [] as string[],
      reliabilityNote: `Source déclarée : ${sourceName} (à confirmer par la rédaction)`,
      freshnessLabel: classifyFreshness(item.publishedAt),
      dedupeKey: item.dedupeKey,
      status: 'pending' as const,
      publishedAt: item.publishedAt,
      collectedAt: nowIso,
    }));

    if (enrichWithAi && process.env.GEMINI_API_KEY) {
      try {
        const ai = getGeminiClient();
        const promptInput = JSON.stringify(
          items.map((it, idx) => ({
            index: idx,
            title: it.originalTitle,
            excerpt: it.excerpt.slice(0, 450),
            publishedAt: it.publishedAt,
          })),
        );

        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          system_instruction:
            "Tu es un rédacteur en chef adjoint de STRONG MEDIATECH. Pour chaque dépêche fournie, produis une synthèse originale en français fondée UNIQUEMENT sur le titre et l'extrait fournis. N'invente AUCUN chiffre, citation, décision ou fait absent du texte. Classe chaque élément dans l'une des catégories: ia, actualites-tech, entreprises-tech, decisions-regulations, afrique-tech, science-innovation.",
          input: `Analyse ces dépêches RSS issues de "${sourceName}" :\n${promptInput}`,
          generation_config: { thinking_level: 'low' },
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  index: { type: 'integer' },
                  suggestedTitle: { type: 'string' },
                  detectedCategory: { type: 'string' },
                  aiSummary: { type: 'string' },
                  entities: { type: 'array', items: { type: 'string' } },
                  reliabilityNote: { type: 'string' },
                },
                required: [
                  'index',
                  'suggestedTitle',
                  'detectedCategory',
                  'aiSummary',
                  'entities',
                  'reliabilityNote',
                ],
              },
            },
          },
        });

        const allowedCats = new Set([
          'ia',
          'actualites-tech',
          'entreprises-tech',
          'decisions-regulations',
          'afrique-tech',
          'science-innovation',
        ]);
        const parsedAi = JSON.parse(interaction.output_text?.trim() || '[]') as Array<{
          index: number;
          suggestedTitle?: string;
          detectedCategory?: string;
          aiSummary?: string;
          entities?: string[];
          reliabilityNote?: string;
        }>;

        for (const row of parsedAi) {
          const target = enriched[row.index];
          if (!target) continue;
          if (row.suggestedTitle) target.suggestedTitle = row.suggestedTitle.slice(0, 240);
          if (row.detectedCategory && allowedCats.has(row.detectedCategory)) {
            target.detectedCategory = row.detectedCategory;
          }
          if (row.aiSummary) target.aiSummary = row.aiSummary.slice(0, 1100);
          if (Array.isArray(row.entities)) {
            target.entities = row.entities
              .filter((e) => typeof e === 'string')
              .map((e) => e.slice(0, 60))
              .slice(0, 8);
          }
          if (row.reliabilityNote) target.reliabilityNote = row.reliabilityNote.slice(0, 280);
        }
      } catch (aiErr) {
        console.error('AI enrichment skipped for RSS batch:', aiErr);
      }
    }

    res.json({ items: enriched });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Erreur lors de la récupération du flux RSS.';
    res.status(400).json({ error: message });
  }
});

// ─── AI Editorial Assistant ───
app.post('/api/ai/editorial', async (req: Request, res: Response) => {
  const { mode, content, title } = req.body ?? {};
  if (typeof mode !== 'string' || typeof content !== 'string' || content.trim().length < 10) {
    res.status(400).json({ error: 'Veuillez fournir un mode et un texte source suffisant.' });
    return;
  }

  const instructions: Record<string, string> = {
    summarize:
      "Produis un résumé journalistique clair et concis (3 à 4 phrases) en français, suivi de 3 points clés « Ce qu'il faut retenir ». Ne rajoute aucune information absente du texte.",
    headlines:
      "Propose 5 titres journalistiques percutants, rigoureux et non racoleurs en français pour ce contenu (style Wired / MIT Technology Review / Bloomberg Technology).",
    intro:
      "Rédige une introduction (chapô + premier paragraphe) professionnelle, accessible et informative en français, fidèle aux faits du texte.",
    simplify:
      "Vulgarise les concepts techniques présents dans ce texte pour un lecteur curieux mais non spécialiste, avec une structure claire et des analogies précises sans déformer les faits.",
    seo:
      "Génère : une méta-description SEO (140–155 caractères), 8 mots-clés pertinents, un slug d'URL propre et 3 angles d'analyse éditoriale.",
    translate_en:
      "Traduis fidèlement ce texte journalistique en anglais professionnel en conservant le ton éditorial, les noms propres et la précision factuelle.",
    translate_fr:
      "Traduis fidèlement ce texte journalistique en français professionnel en conservant le ton éditorial, les noms propres et la précision factuelle.",
    angle:
      "Identifie les tendances de fond, les contradictions éventuelles à vérifier et propose 3 angles d'enquête approfondie pour la rédaction de STRONG MEDIATECH.",
  };

  const taskInstruction = instructions[mode];
  if (!taskInstruction) {
    res.status(400).json({ error: 'Mode éditorial non reconnu.' });
    return;
  }

  try {
    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        "Tu es l'assistant éditorial de STRONG MEDIATECH. Règle absolue : n'invente jamais de faits, citations, dates ou chiffres. Signale explicitement si une donnée manque pour répondre. Réponds en texte clair structuré.",
      input: `${taskInstruction}\n\nTitre : ${typeof title === 'string' ? title.slice(0, 240) : '(non spécifié)'}\n\nContenu source :\n${content.slice(0, 8000)}`,
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    res.json({ result: interaction.output_text || '' });
  } catch (err: unknown) {
    console.error('AI editorial error:', err);
    const msg =
      err instanceof Error
        ? err.message
        : "Impossible d'exécuter l'assistant éditorial pour le moment.";
    res.status(502).json({ error: msg });
  }
});

// ─── "Comprendre l'actualité" Reader Q&A ───
app.post('/api/ai/explain', async (req: Request, res: Response) => {
  const { question, articleTitle, articleSummary, articleText, sources } = req.body ?? {};
  if (typeof question !== 'string' || question.trim().length < 3) {
    res.status(400).json({ error: 'Veuillez poser une question valide.' });
    return;
  }
  if (typeof articleText !== 'string' || articleText.trim().length < 20) {
    res.status(400).json({ error: "Le contenu de l'article est requis pour répondre." });
    return;
  }

  const safeSources = Array.isArray(sources)
    ? sources
        .filter((s) => s && typeof s.name === 'string')
        .map((s) => `- ${s.name}${typeof s.url === 'string' && s.url ? ` (${s.url})` : ''}`)
        .join('\n')
    : '';

  try {
    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        "Tu es l'outil « Comprendre l'actualité » de STRONG MEDIATECH. Réponds aux questions des lecteurs en français, de manière pédagogique et concise, en t'appuyant STRICTEMENT sur le contenu et les sources de l'article ci-dessous. Si la question porte sur un fait absent de l'article, indique-le honnêtement sans inventer ni spéculer.",
      input: `Article : ${String(articleTitle || '').slice(0, 240)}\nRésumé : ${String(articleSummary || '').slice(0, 600)}\n\nCorps de l'article :\n${articleText.slice(0, 10000)}\n\nSources citées :\n${safeSources || 'Aucune source externe listée.'}\n\nQuestion du lecteur : ${question.trim().slice(0, 500)}`,
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    res.json({ answer: interaction.output_text || '' });
  } catch (err: unknown) {
    console.error('Explain article error:', err);
    const msg =
      err instanceof Error ? err.message : "Erreur lors de l'analyse de votre question.";
    res.status(502).json({ error: msg });
  }
});

// ─── Vite Dev / Static Prod ───
async function startServer() {
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output missing.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`STRONG MEDIATECH server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
