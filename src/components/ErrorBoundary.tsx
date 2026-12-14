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
    let readable = error.message || 'An unexpected application error occurred.';
    try {
      const parsed = JSON.parse(error.message) as {
        error?: string;
        operationType?: string;
        path?: string;
      };
      if (parsed.error) {
        readable = `${parsed.error}${parsed.path ? ` (${parsed.operationType ?? 'op'} on ${parsed.path})` : ''}`;
      }
    } catch {
      // keep original message
    }
    return {
      hasError: true,
      errorMessage: readable,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught ErrorBoundary error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center px-6 py-12">
          <div className="max-w-md w-full bg-white border border-black/10 rounded-xl p-8">
            <p className="text-xs font-medium tracking-wider uppercase text-[#63615C]">
              Application Notice
            </p>
            <h1 className="font-display text-2xl font-semibold text-[#111315] mt-2">
              Unable to complete request
            </h1>
            <p className="text-sm text-[#4B5563] mt-3 leading-relaxed">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="mt-6 px-5 py-2.5 text-sm font-medium bg-[#111315] text-white rounded-lg hover:bg-[#272A2E] transition-colors cursor-pointer"
            >
              Return to Marketplace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
