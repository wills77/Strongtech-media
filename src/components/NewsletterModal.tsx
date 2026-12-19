import { useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import { subscribeNewsletter } from '../lib/firestoreApi.ts';

interface NewsletterModalProps {
  open: boolean;
  onClose: () => void;
}

export function NewsletterModal({ open, onClose }: NewsletterModalProps) {
  const [email, setEmail] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmed = email.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmed)) {
      setError('Veuillez saisir une adresse email valide.');
      return;
    }
    setSubmitting(true);
    try {
      await subscribeNewsletter(trimmed, frequency);
      setSuccess(true);
      setEmail('');
    } catch (err) {
      console.error(err);
      setError("Impossible d'enregistrer votre inscription pour le moment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="newsletter-title"
    >
      <div className="w-full max-w-md bg-white dark:bg-[#0A1628] border border-slate-200 dark:border-slate-800 p-8 relative">
        <button
          onClick={() => {
            setSuccess(false);
            setError('');
            onClose();
          }}
          className="absolute top-4 right-4 p-2 text-slate-500 hover:text-[#0A1628] dark:hover:text-white cursor-pointer"
          aria-label="Fermer"
        >
          <X className="w-4 h-4" />
        </button>

        {success ? (
          <div className="space-y-4 py-4">
            <div className="w-10 h-10 flex items-center justify-center bg-[#2563EB]/10 text-[#2563EB] dark:text-[#60A5FA]">
              <Check className="w-5 h-5" />
            </div>
            <h2
              id="newsletter-title"
              className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-white"
            >
              Inscription confirmée
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Vous recevrez la sélection éditoriale{' '}
              {frequency === 'daily' ? 'quotidienne' : 'hebdomadaire'} de STRONG MEDIATECH.
              Vous pourrez vous désinscrire à tout moment via la rédaction.
            </p>
            <button
              onClick={() => {
                setSuccess(false);
                onClose();
              }}
              className="w-full py-2.5 text-sm font-medium bg-[#0A1628] dark:bg-[#2563EB] text-white hover:opacity-90 cursor-pointer"
            >
              Retour au journal
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-[#2563EB] dark:text-[#60A5FA] mb-2">
                Briefing éditorial
              </p>
              <h2
                id="newsletter-title"
                className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-white"
              >
                L’essentiel de la Tech, sélectionné sans bruit
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                Intelligence artificielle, décisions réglementaires, grandes entreprises et
                innovations africaines directement dans votre boîte de réception.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Fréquence d’envoi
              </label>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setFrequency('daily')}
                  className={`py-2 text-xs font-medium transition-colors cursor-pointer ${
                    frequency === 'daily'
                      ? 'bg-white dark:bg-[#0A1628] text-[#0A1628] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#0A1628] dark:hover:text-white'
                  }`}
                >
                  Quotidienne
                </button>
                <button
                  type="button"
                  onClick={() => setFrequency('weekly')}
                  className={`py-2 text-xs font-medium transition-colors cursor-pointer ${
                    frequency === 'weekly'
                      ? 'bg-white dark:bg-[#0A1628] text-[#0A1628] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#0A1628] dark:hover:text-white'
                  }`}
                >
                  Hebdomadaire
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="nl-email"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Adresse email
              </label>
              <input
                id="nl-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@organisation.com"
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#060D1A] border border-slate-300 dark:border-slate-700 text-[#0A1628] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            {error && (
              <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white transition-colors cursor-pointer"
            >
              {submitting ? 'Inscription en cours...' : 'S’abonner gratuitement'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
