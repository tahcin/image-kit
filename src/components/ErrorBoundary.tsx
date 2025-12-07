import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: '2rem', textAlign: 'center', color: '#ef4444' }}>
                    <h2>Something went wrong.</h2>
                    <pre style={{ marginTop: '1rem', overflow: 'auto', maxWidth: '800px', margin: '1rem auto', padding: '1rem', background: '#f3f4f6', borderRadius: '0.5rem' }}>
                        {this.state.error?.message}
                    </pre>
                    <a href="/" className="btn btn--primary" style={{ marginTop: '1rem', display: 'inline-block', textDecoration: 'none' }}>
                        Return Home
                    </a>
                </div>
            );
        }

        return this.props.children;
    }
}
