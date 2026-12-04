// Se il tutorial è già stato visto. Sta fuori da Tutorial.tsx: il menu lo chiede all'avvio, mentre il tutorial si
// scarica solo quando serve.

const SEEN_KEY = 'nexum-tutorial-seen';

/** Senza localStorage non si può ricordare: meglio non riproporre il tutorial a ogni apertura. */
export function tutorialSeen(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) !== null;
  } catch {
    return true;
  }
}

export function markTutorialSeen(): void {
  try {
    localStorage.setItem(SEEN_KEY, '1');
  } catch {
    // Vedi tutorialSeen.
  }
}
