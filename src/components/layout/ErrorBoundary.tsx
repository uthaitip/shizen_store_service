import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-4 bg-washi">
          <p className="font-shippori text-5xl text-shizen-border">エラー</p>
          <p className="text-xs tracking-widest uppercase text-primary">
            Something went wrong
          </p>
          <p className="text-sm text-ink-muted text-center max-w-sm">
            {this.state.error?.message}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="text-xs  uppercase px-8 py-3 bg-ink text-washi border-0 cursor-pointer transition-opacity hover:opacity-75"
          >
            โหลดหน้าใหม่
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
