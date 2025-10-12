import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        // Update state so the next render will show the fallback UI
        console.error('Error caught by boundary:', error);
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        // Log the error to console (and could also log to an error reporting service)
        console.error('ErrorBoundary caught an error:', error, errorInfo);

        this.setState({
            error: error,
            errorInfo: errorInfo
        });
    }

    render() {
        if (this.state.hasError) {
            // Fallback UI
            return (
                <div className="error-boundary">
                    <div className="error-content">
                        <h2>🚨 Something went wrong</h2>
                        <p>We're sorry, but something unexpected happened. Please try refreshing the page.</p>
                        <button
                            onClick={() => window.location.reload()}
                            className="refresh-button"
                        >
                            Refresh Page
                        </button>
                        {import.meta.env.DEV && (
                            <details className="error-details">
                                <summary>Error Details (Development Only)</summary>
                                <pre className="error-stack">
                                    {this.state.error && this.state.error.toString()}
                                    <br />
                                    {this.state.errorInfo.componentStack}
                                </pre>
                            </details>
                        )}
                    </div>
                    <style jsx>{`
                        .error-boundary {
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            min-height: 400px;
                            padding: 20px;
                        }
                        .error-content {
                            text-align: center;
                            max-width: 500px;
                        }
                        .refresh-button {
                            background: #007bff;
                            color: white;
                            border: none;
                            padding: 10px 20px;
                            border-radius: 5px;
                            cursor: pointer;
                            margin-top: 15px;
                        }
                        .refresh-button:hover {
                            background: #0056b3;
                        }
                        .error-details {
                            margin-top: 20px;
                            text-align: left;
                        }
                        .error-stack {
                            background: #f8f9fa;
                            padding: 10px;
                            border-radius: 5px;
                            font-size: 12px;
                            overflow-x: auto;
                            white-space: pre-wrap;
                        }
                    `}</style>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
