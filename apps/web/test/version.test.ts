import { describe, expect, it } from 'vitest';
import { PATCH_NOTES } from '../src/patchNotes';

describe('versione', () => {
  // Il menu mostra la versione del package.json: deve essere quella dell'ultima voce delle Patch notes.
  it('la prima voce delle Patch notes è la versione del gioco', () => {
    expect(PATCH_NOTES[0]!.version).toBe(__APP_VERSION__);
  });
});
