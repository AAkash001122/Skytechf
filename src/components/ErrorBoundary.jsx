import { Component } from 'react';
import { report } from '../utils/report';

const KEY = 'skytech-reloaded-at';

/** Reloads once to get fresh files; returns false if it already did that a moment ago, so it cannot loop. */
export function reloadOnce() {
  try {
    if (Date.now() - Number(sessionStorage.getItem(KEY)) < 30000) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

/** Without this, one error leaves a blank page. */
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    report('error', `Page failed: ${error?.message}`);
    // Typical after an update: the open page asks for a file that has been replaced.
    if (/dynamically imported module|module script|Loading chunk|preload/i.test(String(error?.message))) reloadOnce();
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-success">$ system recover</p>
        <h1 className="text-2xl font-bold">This page needs a refresh</h1>
        <p className="max-w-sm text-sm text-muted">Something did not load correctly.</p>
        <button type="button" onClick={() => window.location.reload()} className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-bg">Reload page</button>
      </div>
    );
  }
}
