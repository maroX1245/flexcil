import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Lumen Study ErrorBoundary]', error.message, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#f4f5f7',
            padding: 24,
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          <div
            style={{
              maxWidth: 460,
              background: '#ffffff',
              borderRadius: 12,
              padding: 28,
              boxShadow: '0 8px 30px rgba(0,0,0,0.1)',
              color: '#28364a',
            }}
          >
            <h1 style={{ margin: '0 0 8px', fontSize: 18 }}>Something went wrong</h1>
            <p style={{ margin: '0 0 16px', color: '#5a6779', fontSize: 13 }}>
              Lumen Study encountered an unexpected error. Your saved local notes and documents are preserved in browser storage.
            </p>
            <div className="error-banner" style={{ marginBottom: 16 }}>
              {this.state.message}
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => this.setState({ hasError: false, message: '' })}
            >
              Try to recover
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
