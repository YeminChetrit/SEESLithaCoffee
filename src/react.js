import { useEffect, useState } from 'react';
import { LithaCoffeeLoader } from './index.js';

/**
 * Hook : renvoie une instance de LithaCoffeeLoader (null côté serveur).
 *   const loader = useCoffeeLoader({ drink: 'cappuccino' });
 *   loader.start(); loader.setProgress(40); loader.stop();
 */
export function useCoffeeLoader(options) {
  const [loader] = useState(() =>
    typeof window === 'undefined' ? null : new LithaCoffeeLoader(options)
  );
  useEffect(() => () => loader?.destroy(), [loader]);
  return loader;
}

/**
 * Composant déclaratif :
 *   <CoffeeLoader active={loading} progress={42} drink="long" />
 * `progress` omis ou null = durée indéterminée.
 */
export function CoffeeLoader({ active = false, progress = null, ...options }) {
  const loader = useCoffeeLoader(options);

  useEffect(() => {
    if (!loader) return;
    if (active) {
      if (!loader.isOpen) loader.start();
      if (progress !== null && progress !== undefined) loader.setProgress(progress);
    } else {
      loader.stop();
    }
  }, [loader, active, progress]);

  return null;
}

export { LithaCoffeeLoader };
