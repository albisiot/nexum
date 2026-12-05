// Le simulazioni (sim/*.sim.ts) non fanno parte dei test: si lanciano a mano con `npm run simula-poteri`.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { include: ['sim/**/*.sim.ts'], testTimeout: 0 },
});
