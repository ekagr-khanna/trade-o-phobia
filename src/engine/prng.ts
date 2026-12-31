/**
 * Deterministic seeded pseudo-random number generator (Mulberry32).
 * Ensures every simulation run and scenario can be replayed with identical results.
 */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates an approximately normal random value centered at 0 with std dev ~1
 * using the Irwin-Hall approximation (sum of 6 uniforms - 3, scaled).
 */
export function nextNormal(rng: () => number): number {
  let sum = 0;
  for (let i = 0; i < 6; i += 1) {
    sum += rng();
  }
  return (sum - 3) * 1.414;
}

export function roundSeed(baseSeed: number, round: number, salt = 0): number {
  return ((baseSeed * 1664525) ^ (round * 1013904223) ^ (salt * 2654435761)) >>> 0;
}
