import React from 'react';

/** The last net: a crash says so and offers a way back to the saved run. */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  declare props: { children: React.ReactNode };
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Briscolatro si è fermato:', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="min-h-[100dvh] bar-table grid place-items-center p-5">
        <div className="bar-paper rounded-[4px] p-6 max-w-md text-center">
          <h1 className="font-pixel ink-red text-[26px] leading-tight">Si è rovesciato il tavolo</h1>
          <p className="font-retro ink text-[18px] mt-3">
            Il gioco si è fermato per un errore. La partita è salvata all’ultima presa: ricarica e scegli «Riprendi la
            partita».
          </p>
          <button type="button" className="paper-btn w-full mt-5" data-variant="primary" onClick={() => window.location.reload()}>
            Ricarica
          </button>
        </div>
      </main>
    );
  }
}
