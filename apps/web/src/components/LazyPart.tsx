// Le parti dell'app che non servono all'apertura (Editor, Tutorial, Online, Patch notes, Prossimamente) si scaricano
// a parte: il gioco si apre prima. Appena il browser è libero si scaricano comunque in sottofondo, così quando si
// aprono sono già pronte, anche se nel frattempo il sito è stato aggiornato e i vecchi file non ci sono più.
import { Component, Suspense, lazy } from 'react';
import type { ComponentType, ReactNode } from 'react';

const loaders: (() => Promise<unknown>)[] = [];

/** Un componente scaricato la prima volta che si mostra. */
export function lazyPart<P extends object>(load: () => Promise<ComponentType<P>>) {
  loaders.push(load);
  return lazy(async () => ({ default: await load() }));
}

/** Scarica in sottofondo tutte le parti, quando il browser non ha altro da fare. Va chiamata una volta all'avvio. */
export function preloadParts(): () => void {
  const run = () => loaders.forEach((load) => load().catch(() => undefined));
  // Safari non ha requestIdleCallback: lì si aspetta un momento dopo l'apertura.
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(run, { timeout: 4000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(run, 1500);
  return () => window.clearTimeout(id);
}

/** Mostra una parte scaricata a parte; se non arriva (senza connessione, per esempio) propone di ricaricare. */
export function Part({ children }: { children: ReactNode }) {
  return (
    <PartBoundary>
      <Suspense fallback={null}>{children}</Suspense>
    </PartBoundary>
  );
}

class PartBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="panel part-error" role="alert">
        <p>Questa pagina non si è aperta: forse manca la connessione, o il gioco è stato appena aggiornato.</p>
        <button type="button" className="btn primary" onClick={() => window.location.reload()}>
          Ricarica
        </button>
      </section>
    );
  }
}
