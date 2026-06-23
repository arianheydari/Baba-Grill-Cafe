import { SAFFRON_THREAD_TEXTURES } from './threadTextures';

let prefetchPromise: Promise<void> | null = null;

/** Warm Pixi and thread textures before the section mounts its canvas. */
export function prefetchSaffronAssets(): Promise<void> {
  if (prefetchPromise) return prefetchPromise;

  prefetchPromise = (async () => {
    const { Assets } = await import('pixi.js');
    await Promise.all(
      SAFFRON_THREAD_TEXTURES.map((url) =>
        Assets.load({
          src: url,
          parser: 'texture',
          data: { alphaMode: 'no-premultiply-alpha' },
        }),
      ),
    );
  })().catch(() => {
    prefetchPromise = null;
  }) as Promise<void>;

  return prefetchPromise;
}
