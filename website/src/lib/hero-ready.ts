// Resolves once the hero video can play, so below-the-fold videos don't
// compete with it for bandwidth. Falls back after a few seconds so a stalled
// hero never keeps the rest of the page from loading.
const FALLBACK_MS = 4000;

let resolveHeroReady: () => void = () => {};

export const heroReady: Promise<void> =
  typeof window === "undefined"
    ? Promise.resolve()
    : new Promise((resolve) => {
        resolveHeroReady = resolve;
        setTimeout(resolve, FALLBACK_MS);
      });

export function markHeroReady() {
  resolveHeroReady();
}
