import { Component } from "react";

export class ErrorBoundary extends Component {
  state = {
    hasError: false,
  };

  static getDerivedStateFromError() {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Application rendering error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({
      hasError: false,
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <main role="alert">
          <h1>Something went wrong</h1>
          <p>An unexpected application error occurred.</p>
          <button type="button" onClick={this.handleReset}>
            Try again
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}
