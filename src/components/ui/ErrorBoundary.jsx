import { Component } from 'react';
import { RefreshCw } from 'lucide-react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('Unexpected app error', error);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="min-h-screen bg-cream px-4 pt-28 pb-16">
        <div className="mx-auto max-w-lg rounded-2xl border border-secondary/20 bg-white p-8 text-center shadow-xl shadow-primary/10">
          <h1 className="font-heading text-2xl font-bold text-dark">
            Something went wrong
          </h1>
          <p className="mt-3 text-sm leading-6 text-dark-light/70">
            The app hit an unexpected issue. Please refresh and try again.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-lg shadow-primary/25 hover:bg-primary-dark"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </main>
    );
  }
}

export default ErrorBoundary;
