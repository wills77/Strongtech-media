import type { AppView, Category } from '../types.ts';

interface FooterProps {
  categories: Category[];
  onNavigate: (view: AppView) => void;
  onOpenNewsletter: () => void;
}

export function Footer({ categories, onNavigate, onOpenNewsletter }: FooterProps) {
  return (
    <footer className="bg-[#0A1628] text-slate-300 border-t border-slate-800/80 mt-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-800">
          <div className="md:col-span-5 space-y-4">
            <button
              onClick={() => onNavigate({ type: 'home' })}
              className="font-serif text-2xl font-bold tracking-tight text-white cursor-pointer"
            >
              STRONG <span className="text-[#60A5FA]">MEDIATECH</span>
            </button>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              L’actualité Tech. L’innovation. L’avenir. Journal numérique dédié à
              l’intelligence artificielle, aux entreprises technologiques, aux décisions
              réglementaires et à la transformation numérique en Afrique et dans le monde.
            </p>
            <button
              onClick={onOpenNewsletter}
              className="px-5 py-2.5 text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer"
            >
              Recevoir le briefing quotidien
            </button>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-slate-400">
              Rubriques éditoriales
            </h3>
            <ul className="space-y-2 text-sm">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() => onNavigate({ type: 'category', categoryId: cat.id })}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-slate-400">
              Journal & Ressources
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  onClick={() => onNavigate({ type: 'decisions' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Suivi des décisions Tech
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate({ type: 'favorites' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Articles sauvegardés
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate({ type: 'about' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  À propos & Méthodologie
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate({ type: 'admin' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Espace rédaction
                </button>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Plan du site (XML)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} STRONG MEDIATECH. Tous droits réservés.</p>
          <p>
            Les contenus marqués « Édition de démonstration » servent d’exemples éditoriaux
            en attendant les articles publiés par la rédaction.
          </p>
        </div>
      </div>
    </footer>
  );
}
