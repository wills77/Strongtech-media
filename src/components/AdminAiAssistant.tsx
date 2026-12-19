import { useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';
import { addAutomationLog } from '../lib/firestoreApi.ts';

const MODES = [
  { id: 'summarize', label: 'Résumer + 3 points clés' },
  { id: 'headlines', label: '5 titres journalistiques' },
  { id: 'intro', label: 'Rédiger un chapô' },
  { id: 'simplify', label: 'Vulgariser' },
  { id: 'seo', label: 'SEO & mots-clés' },
  { id: 'angle', label: 'Angles & tendances' },
  { id: 'translate_en', label: 'Traduire (EN)' },
  { id: 'translate_fr', label: 'Traduire (FR)' },
] as const;

export function AdminAiAssistant() {
  const [mode, setMode] = useState<string>('summarize');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleRun = async () => {
    setError('');
    setResult('');
    if (content.trim().length < 15) {
      setError('Collez un texte source ou communiqué officiel d’au moins 15 caractères.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/ai/editorial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, title: title.trim(), content: content.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur lors de l'appel à l'assistant IA.");
      setResult(data.result || '');
      addAutomationLog({
        jobType: mode.startsWith('translate') ? 'ai_translate' : 'ai_summarize',
        status: 'success',
        summary: `Assistant IA exécuté (${mode}) sur « ${(title || content).slice(0, 48)}… »`,
        itemsProcessed: 1,
        createdAt: new Date().toISOString(),
      }).catch(() => {});
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erreur inattendue.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-white">
          Assistant IA éditorial
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Synthétisez, titrez, traduisez et optimisez pour le SEO à partir de sources
          réelles. L’assistant ne crée ni citation ni chiffre absent du texte fourni.
        </p>
      </div>

      <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-900">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === m.id
                ? 'bg-white dark:bg-[#0A1628] text-[#0A1628] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-[#0A1628] dark:hover:text-white'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Titre provisoire ou sujet (optionnel)"
            className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white focus:outline-none focus:border-[#2563EB]"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={11}
            placeholder="Collez ici une dépêche, un communiqué officiel ou un brouillon d'article..."
            className="w-full px-3.5 py-3 text-sm bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white focus:outline-none focus:border-[#2563EB]"
          />
          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
          <button
            onClick={handleRun}
            disabled={busy}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            {busy ? 'Génération en cours...' : 'Exécuter la tâche éditoriale'}
          </button>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1628] p-5 flex flex-col min-h-[280px]">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
            <span className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              Proposition éditoriale
            </span>
            {result && (
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-xs text-[#2563EB] dark:text-[#60A5FA] cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copié' : 'Copier'}
              </button>
            )}
          </div>
          {result ? (
            <div className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line overflow-y-auto">
              {result}
            </div>
          ) : (
            <p className="text-xs text-slate-400 dark:text-slate-500 m-auto text-center max-w-xs">
              Le résultat s’affichera ici. Relisez et vérifiez systématiquement les faits
              avant toute publication.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
