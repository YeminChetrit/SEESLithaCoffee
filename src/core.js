/**
 * Logique pure du loader : aucune dépendance au DOM (donc testable sous Node).
 */

export const DRINKS = Object.freeze({
  espresso: { coffee: '#3a1d0c', crema: '#c68a4e', foam: null, foamHeight: 0 },
  long: { coffee: '#59321a', crema: '#d7a066', foam: null, foamHeight: 0 },
  cappuccino: { coffee: '#6a3b1b', crema: '#b9824d', foam: '#f6ead7', foamHeight: 0.3 },
});

export const TEXTS = Object.freeze({
  fr: {
    title: 'Votre café arrive',
    loading: 'Chargement en cours',
    ready: 'Votre café est prêt !',
    close: 'Fermer',
    soundOn: 'Activer le son',
    soundOff: 'Couper le son',
  },
  en: {
    title: 'Your coffee is on its way',
    loading: 'Loading',
    ready: 'Your coffee is ready!',
    close: 'Close',
    soundOn: 'Turn sound on',
    soundOff: 'Turn sound off',
  },
});

export const MESSAGES = Object.freeze({
  fr: [
    'Mouture des grains en cours…',
    'Chauffe de l’eau à 92 °C…',
    'Tassage du café, avec tendresse…',
    'Extraction à 9 bars de pression…',
    'Le voilier-cargo n’a pas eu de retard, promis.',
    'Torréfaction aux granulés de bois : on assume.',
    'Ne touchez pas au verre, il est brûlant.',
    'Un bon café ne se brusque pas.',
  ],
  en: [
    'Grinding the beans…',
    'Heating the water to 92 °C…',
    'Tamping the coffee, gently…',
    'Extracting at 9 bars of pressure…',
    'The cargo sailboat arrived on time, promise.',
    'Roasted with wood pellets, and proud of it.',
    'Careful, the glass is hot.',
    'Good coffee can’t be rushed.',
  ],
});

export const DEFAULTS = Object.freeze({
  drink: 'espresso',
  locale: 'auto',
  title: null,
  texts: null,
  messages: null,
  messageInterval: 2600,
  readyDelay: 1400,
  autoStop: true,
  dismissible: false,
  sound: false,
  soundToggle: false,
  colors: null,
  container: null,
  zIndex: null,
});

function detectLocale() {
  const lang = typeof document !== 'undefined' ? document.documentElement.lang : '';
  return String(lang || '').toLowerCase().startsWith('en') ? 'en' : 'fr';
}

/** Valeur 0–100, ou null si la valeur n'est pas un nombre. */
export function clampProgress(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.min(100, Math.max(0, n));
}

/** Fusionne les options de l'utilisateur avec les valeurs par défaut. */
export function resolveOptions(input = {}) {
  const o = { ...DEFAULTS, ...input };
  if (!DRINKS[o.drink]) o.drink = DEFAULTS.drink;
  o.locale = o.locale === 'en' || o.locale === 'fr' ? o.locale : detectLocale();
  o.texts = { ...TEXTS[o.locale], ...(input.texts || {}) };
  if (typeof input.title === 'string' && input.title) o.texts.title = input.title;
  if (input.messages === false) o.messages = [];
  else if (Array.isArray(input.messages) && input.messages.length) o.messages = input.messages.map(String);
  else o.messages = MESSAGES[o.locale];
  o.colors = { ...(input.colors || {}) };
  o.messageInterval = Math.max(800, Number(o.messageInterval) || DEFAULTS.messageInterval);
  const delay = Number(o.readyDelay);
  o.readyDelay = Number.isFinite(delay) ? Math.max(0, delay) : DEFAULTS.readyDelay;
  return o;
}

/**
 * Machine d'état du chargement.
 * status : 'idle' | 'running' | 'ready' ; progress : null (durée indéterminée) ou 0–100.
 * `settings.autoStop` est lu à chaque appel : on peut le modifier à chaud.
 */
export function createState(settings = { autoStop: true }) {
  let s = { status: 'idle', progress: null };
  const subscribers = new Set();
  const emit = () => subscribers.forEach((fn) => fn({ ...s }));

  return {
    get: () => ({ ...s }),
    subscribe(fn) {
      subscribers.add(fn);
      return () => subscribers.delete(fn);
    },
    start() {
      s = { status: 'running', progress: null };
      emit();
    },
    setProgress(value) {
      if (s.status !== 'running') return;
      if (value === null || value === undefined) {
        s.progress = null; // retour à la durée indéterminée
      } else {
        const p = clampProgress(value);
        if (p === null) return;
        s.progress = p;
        if (p >= 100 && settings.autoStop) s = { status: 'ready', progress: 100 };
      }
      emit();
    },
    complete() {
      if (s.status !== 'running') return;
      s = { status: 'ready', progress: 100 };
      emit();
    },
    reset() {
      s = { status: 'idle', progress: null };
      emit();
    },
  };
}
