import { useSyncExternalStore } from 'react';
import { getCatalog, setCatalog, validateCatalog } from '@nexum/engine';
import type { Catalog } from '@nexum/engine';
import { FIREBASE_CONFIG } from '../auth/firebaseConfig';

/** L'ultimo catalogo pubblicato arrivato, salvato sul dispositivo. */
const CACHE_KEY = 'nexum-catalogo';

/**
 * Rende attivo il catalogo salvato all'ultima apertura: così le partite usano subito le carte pubblicate, anche
 * prima che arrivi la risposta del database o senza connessione. Restituisce la versione attivata, o null.
 */
function restoreCachedCatalog(): number | null {
  try {
    const text = localStorage.getItem(CACHE_KEY);
    if (!text) return null;
    const catalog = JSON.parse(text) as Catalog;
    if (validateCatalog(catalog).length) throw new Error('Catalogo salvato non valido.');
    setCatalog(catalog);
    return catalog.version;
  } catch {
    try {
      localStorage.removeItem(CACHE_KEY);
    } catch {
      // Memoria del browser non disponibile: si resta sul catalogo predefinito.
    }
    return null;
  }
}

function cacheCatalog(catalog: Catalog): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(catalog));
  } catch {
    // Memoria piena o non disponibile: alla prossima apertura si riparte dal catalogo predefinito.
  }
}

/**
 * All'avvio rende attivo il catalogo pubblicato salvato sul dispositivo, poi scarica quello attuale e, se è più
 * recente, lo rende attivo. Se arriva mentre una partita è in corso, aspetta la fine: cambiare carte a metà partita
 * la romperebbe.
 */
class CatalogStore {
  private version = getCatalog().version;
  private pending: Catalog | null = null;
  private gameRunning = false;
  private beforeOverride: Catalog | null = null;
  private readonly listeners = new Set<() => void>();

  constructor() {
    if (!FIREBASE_CONFIG) return;
    const cached = restoreCachedCatalog();
    if (cached !== null) this.version = getCatalog().version;
    import('./remote')
      .then((m) => m.loadCatalog('published'))
      .then((stored) => {
        // Ogni pubblicazione aumenta la versione: con la stessa versione il catalogo attivo è già quello giusto.
        if (!stored || stored.catalog.version === cached) return;
        const errors = validateCatalog(stored.catalog);
        if (errors.length) {
          console.warn('Catalogo pubblicato non valido, resta quello attivo.', errors);
          return;
        }
        this.offer(stored.catalog);
      })
      .catch((error) => console.warn('Catalogo pubblicato non disponibile, uso quello salvato o il predefinito.', error));
  }

  getSnapshot = (): number => this.version;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  /** Propone un nuovo catalogo (dopo il caricamento o una pubblicazione dall'Editor). */
  offer(catalog: Catalog): void {
    cacheCatalog(catalog);
    this.pending = catalog;
    this.apply();
  }

  /** Una partita online usa il catalogo di chi ha creato la stanza, finché non finisce. */
  override(catalog: Catalog): void {
    this.beforeOverride ??= getCatalog();
    this.gameRunning = true;
    setCatalog(catalog);
    this.version = getCatalog().version;
    this.listeners.forEach((l) => l());
  }

  setGameRunning(running: boolean): void {
    this.gameRunning = running;
    if (!running && this.beforeOverride) {
      this.pending ??= this.beforeOverride;
      this.beforeOverride = null;
    }
    this.apply();
  }

  private apply(): void {
    if (!this.pending || this.gameRunning) return;
    setCatalog(this.pending);
    this.pending = null;
    this.version = getCatalog().version;
    this.listeners.forEach((l) => l());
  }
}

export const catalogStore = new CatalogStore();

/** Versione del catalogo attivo: cambia quando ne viene caricata o pubblicata una nuova. */
export function useCatalogVersion(): number {
  return useSyncExternalStore(catalogStore.subscribe, catalogStore.getSnapshot);
}
