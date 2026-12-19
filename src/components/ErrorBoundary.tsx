import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let message = 'Une erreur inattendue est survenue lors du chargement.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed?.error && parsed.error.includes('Missing or insufficient permissions')) {
        message =
          'Accès refusé par les règles de sécurité Firestore. Vérifiez que vous êtes connecté avec les autorisations requises.';
      } else if (parsed?.error) {
        message = parsed.error;
      }
    } catch {
      if (error.message) message = error.message;
    }
    return { hasError: true, errorMessage: message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('STRONG MEDIATECH ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#060D1A] px-6 py-12">
          <div className="max-w-lg w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1628] p-8">
            <p className="text-xs font-medium tracking-widest uppercase text-[#2563EB] dark:text-[#60A5FA] mb-3">
              Incident de chargement
            </p>
            <h1 className="font-serif text-2xl font-semibold text-[#0A1628] dark:text-slate-100 mb-3">
              Impossible d’afficher cette section
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
              {this.state.errorMessage}
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.reload();
              }}
              className="px-5 py-2.5 text-sm font-medium bg-[#0A1628] dark:bg-[#2563EB] text-white hover:opacity-90 transition-opacity"
            >
              Recharger la page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
