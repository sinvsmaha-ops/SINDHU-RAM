
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-industrial-950 flex items-center justify-center p-4">
          <div className="bg-industrial-800 border-2 border-industrial-danger p-8 rounded-2xl shadow-2xl max-w-lg w-full text-center">
            <div className="w-20 h-20 bg-industrial-danger/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-10 h-10 text-industrial-danger" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">System Critical Error</h1>
            <p className="text-industrial-400 mb-6">
              The application encountered an unexpected state and has stopped to prevent data corruption.
            </p>
            <div className="bg-black/30 p-4 rounded-lg mb-6 text-left overflow-auto max-h-32">
              <code className="text-red-400 text-xs font-mono">
                {this.state.error?.message || "Unknown Error"}
              </code>
            </div>
            <button
              onClick={this.handleReset}
              className="w-full py-4 bg-industrial-accent hover:bg-blue-600 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-5 h-5" /> RESTART SYSTEM
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
