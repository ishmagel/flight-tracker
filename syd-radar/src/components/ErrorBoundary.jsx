import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="app">
          <div className="board">
            <div className="board-header">
              <div className="board-title">
                <span className="board-icon">◉</span>
                <span className="board-name">SYD LIVE RADAR</span>
              </div>
            </div>
            <div className="board-empty board-empty-error">
              DISPLAY ERROR ·{' '}
              <button
                type="button"
                className="inline-action-btn"
                onClick={() => this.setState({ hasError: false })}
              >
                RETRY
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
