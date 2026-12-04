import { DRINKS, createState, resolveOptions } from './core.js';
import { STYLES, dialogHtml, GLASS_HEIGHT, GLASS_TOP } from './template.js';
import { createSound } from './sound.js';

export { DRINKS, MESSAGES, TEXTS } from './core.js';

const Base = typeof HTMLElement !== 'undefined' ? HTMLElement : class {};
const prefersReduced = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const COLOR_VARS = {
  green: '--lce-green',
  glow: '--lce-glow',
  coffee: '--lce-coffee',
  crema: '--lce-crema',
  foam: '--lce-foam',
  background: '--lce-bg',
  text: '--lce-text',
  backdrop: '--lce-backdrop',
};

export class LithaCoffeeLoader extends Base {
  static get observedAttributes() {
    return ['drink', 'progress'];
  }

  /** Crée un loader prêt à l'emploi (non affiché tant que start() n'est pas appelé). */
  static create(options) {
    return new LithaCoffeeLoader(options);
  }

  /** Affiche le loader pendant toute la durée d'une promesse. */
  static async track(promise, options) {
    const loader = new LithaCoffeeLoader(options);
    loader.start();
    try {
      const result = await promise;
      await loader.stop();
      return result;
    } catch (error) {
      await loader.cancel();
      throw error;
    } finally {
      loader.destroy();
    }
  }

  constructor(options = {}) {
    super();
    this._raw = { ...options };
    this._o = resolveOptions(this._raw);
    this._stateOpts = { autoStop: this._o.autoStop };
    this._state = createState(this._stateOpts);
    this._sound = createSound();
    this._soundOn = this._o.sound;
    this._token = 0;
    this._prev = 'idle';
    this._immediate = false;
    this._closeP = null;
    this._timers = {};
    this._locked = false;
    this._onKey = this._onKey.bind(this);

    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${STYLES}</style>${dialogHtml()}`;
    const $ = (selector) => root.querySelector(selector);
    this._dialog = $('.dialog');
    this._machine = $('.machine');
    this._title = $('.title');
    this._msg = $('.msg');
    this._bar = $('.bar');
    this._pct = $('.pct');
    this._live = $('.sr');
    this._foam = $('.coffee-foam');
    this._crema = $('.coffee-crema');
    this._closeBtn = $('.close');
    this._soundBtn = $('.sound');

    this._closeBtn.addEventListener('click', () => this.cancel());
    this._soundBtn.addEventListener('click', () => this._toggleSound());
    root.querySelector('.backdrop').addEventListener('click', (e) => {
      if (e.target === e.currentTarget && this._o.dismissible) this.cancel();
    });
    this._state.subscribe((s) => this._onState(s));
  }

  connectedCallback() {
    this._apply();
  }

  attributeChangedCallback(name, _old, value) {
    if (name === 'drink' && value) this.configure({ drink: value });
    if (name === 'progress' && this.isOpen) this.setProgress(value);
  }

  // ---------------------------------------------------------------- API publique

  get isOpen() {
    return this.hasAttribute('open');
  }

  /** Progression courante (0–100) ou null si la durée est indéterminée. */
  get progress() {
    return this._state.get().progress;
  }

  configure(options = {}) {
    this._raw = { ...this._raw, ...options };
    this._o = resolveOptions(this._raw);
    this._stateOpts.autoStop = this._o.autoStop;
    if ('sound' in options) this._soundOn = this._o.sound;
    this._apply();
    return this;
  }

  /** Ouvre la fenêtre et lance le chargement (durée indéterminée jusqu'au premier setProgress). */
  start(options) {
    if (options) this.configure(options);
    if (!this.isConnected) (this._o.container || document.body).appendChild(this);

    const wasOpen = this.isOpen;
    this._token++;
    this._closeP = null;
    this._prev = 'idle';
    this._immediate = false;

        this.removeAttribute('closing');
    if (!wasOpen) {
      this._prevFocus = document.activeElement;
      this.setAttribute('open', '');
      document.addEventListener('keydown', this._onKey, true);
      this._lockScroll();
      this.style.setProperty('--lce-dur', '0s');
      this.style.setProperty('--lce-fill', '0');
      void this.offsetWidth; // le verre repart de vide avant de se remplir
      this._dialog.focus({ preventScroll: true });
    }

    this._state.start();
    this._startMessages();
    this._announce(this._o.texts.loading);
    if (this._soundOn) this._sound.start();
    this.dispatchEvent(new CustomEvent('start'));
    return this;
  }

  /** Définit la progression réelle (0–100). Sans effet si le loader est fermé. */
  setProgress(value) {
    this._state.setProgress(value);
    return this;
  }

  /** Remplace le message tournant par un texte fixe. */
  setMessage(text) {
    this._stopMessages();
    this._msg.textContent = String(text ?? '');
    return this;
  }

  /** Termine : le verre se remplit, « café prêt », puis la fenêtre disparaît. */
  stop({ immediate = false } = {}) {
    if (!this.isOpen) return Promise.resolve();
    this._immediate = immediate;
    this._state.complete();
    return this._closeP || Promise.resolve();
  }

  /** Ferme tout de suite, sans célébrer. */
  cancel() {
    if (!this.isOpen) return Promise.resolve();
    this._token++;
    this.dispatchEvent(new CustomEvent('cancel'));
    return this._close();
  }

  /** Ferme et retire le composant du DOM. */
  destroy() {
    this._token++;
    this._stopMessages();
    this._sound.stop();
    document.removeEventListener('keydown', this._onKey, true);
    this._unlockScroll();
    this.removeAttribute('open');
    this.removeAttribute('closing');
    this._state.reset();
    this.remove();
  }

  // ---------------------------------------------------------------- interne

  _apply() {
    if (!this.isConnected) return;
    const o = this._o;
    const drink = DRINKS[o.drink];
    const set = (name, value) =>
      value ? this.style.setProperty(name, value) : this.style.removeProperty(name);

    for (const [key, cssVar] of Object.entries(COLOR_VARS)) set(cssVar, o.colors[key]);
    if (!o.colors.coffee) set('--lce-coffee', drink.coffee);
    if (!o.colors.crema) set('--lce-crema', drink.crema);
    if (!o.colors.foam) set('--lce-foam', drink.foam);
    set('--lce-z', o.zIndex);

    const foamH = drink.foamHeight * GLASS_HEIGHT;
    this._foam.setAttribute('height', String(foamH));
    this._crema.setAttribute('y', String(GLASS_TOP + foamH));

    this._title.textContent = o.texts.title;
    this._closeBtn.setAttribute('aria-label', o.texts.close);
    this._closeBtn.hidden = !o.dismissible;
    this._soundBtn.hidden = !o.soundToggle;
    this._syncSoundButton();
  }

  _onState(s) {
    this._render(s);
    if (s.status === 'ready' && this._prev !== 'ready') {
      this._stopMessages();
      this._msg.textContent = this._o.texts.ready;
      this._announce(this._o.texts.ready);
      if (this._soundOn) this._sound.ready();
      this.dispatchEvent(new CustomEvent('ready'));
      this._closeP = this._finish();
    }
    if (s.status !== 'idle') {
      this.dispatchEvent(new CustomEvent('progress', { detail: { value: s.progress } }));
    }
    this._prev = s.status;
  }

  _render({ status, progress }) {
    const reduced = prefersReduced();
    const determinate = progress !== null;
    let fill = 0;
    let dur = 0;
    let ease = 'ease-out';
    if (status === 'ready') {
      fill = 1;
      dur = reduced ? 0 : 0.6;
    } else if (status === 'running' && determinate) {
      fill = progress / 100;
      dur = reduced ? 0 : 0.5;
    } else if (status === 'running') {
      // Durée indéterminée : le verre se remplit lentement, sans jamais déborder.
      fill = reduced ? 0.5 : 0.9;
      dur = reduced ? 0 : 24;
      ease = 'cubic-bezier(.1,.7,.25,1)';
    }
    this.style.setProperty('--lce-dur', `${dur}s`);
    this.style.setProperty('--lce-ease', ease);
    this.style.setProperty('--lce-fill', String(fill));

    this._dialog.dataset.state = status;
    this._machine.classList.toggle('warm', fill >= 0.2);

    if (determinate || status === 'ready') {
      const value = Math.round(status === 'ready' ? 100 : progress);
      this._bar.setAttribute('aria-valuenow', String(value));
      this._bar.setAttribute('aria-valuetext', `${value} %`);
      this._pct.textContent = `${value} %`;
    } else {
      this._bar.removeAttribute('aria-valuenow');
      this._bar.removeAttribute('aria-valuetext');
      this._pct.textContent = '';
    }
  }

  async _finish() {
    const token = this._token;
    if (!this._immediate) await wait(this._o.readyDelay);
    if (token !== this._token) return;
    await this._close();
  }

  async _close() {
    const token = this._token;
    this._stopMessages();
    this._sound.stop();
    this.setAttribute('closing', '');
    await wait(prefersReduced() ? 0 : 260);
    if (token !== this._token) return;
    this.removeAttribute('closing');
    this.removeAttribute('open');
    document.removeEventListener('keydown', this._onKey, true);
    this._unlockScroll();
    this._state.reset();
    const previous = this._prevFocus;
    this._prevFocus = null;
    if (previous && typeof previous.focus === 'function') previous.focus({ preventScroll: true });
    this.dispatchEvent(new CustomEvent('close'));
  }

  _startMessages() {
    this._stopMessages();
    const list = this._o.messages;
    if (!list.length) {
      this._msg.textContent = '';
      return;
    }
    let i = Math.floor(Math.random() * list.length);
    const show = () => {
      this._msg.textContent = list[i % list.length];
      i++;
    };
    show();
    if (list.length > 1) this._timers.msg = setInterval(show, this._o.messageInterval);
  }

  _stopMessages() {
    clearInterval(this._timers.msg);
    this._timers.msg = null;
  }

  _announce(text) {
    this._live.textContent = '';
    this._live.textContent = text;
  }

  _toggleSound() {
    this._soundOn = !this._soundOn;
    this._syncSoundButton();
    if (!this.isOpen) return;
    if (this._soundOn && this._state.get().status === 'running') this._sound.start();
    else this._sound.stop();
  }

  _syncSoundButton() {
    this._soundBtn.setAttribute('aria-pressed', String(this._soundOn));
    this._soundBtn.setAttribute(
      'aria-label',
      this._soundOn ? this._o.texts.soundOff : this._o.texts.soundOn
    );
  }

  _lockScroll() {
    if (this._locked) return;
    this._locked = true;
    this._prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
  }

  _unlockScroll() {
    if (!this._locked) return;
    this._locked = false;
    document.documentElement.style.overflow = this._prevOverflow || '';
  }

  _onKey(e) {
    if (!this.isOpen) return;
    if (e.key === 'Escape' && this._o.dismissible) {
      e.preventDefault();
      e.stopPropagation();
      this.cancel();
      return;
    }
    if (e.key !== 'Tab') return;
    const focusables = [...this.shadowRoot.querySelectorAll('button:not([hidden])')];
    if (!focusables.length) {
      e.preventDefault();
      this._dialog.focus({ preventScroll: true });
      return;
    }
    const active = this.shadowRoot.activeElement;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && (active === first || active === this._dialog)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    } else if (!this.shadowRoot.contains(active)) {
      e.preventDefault();
      first.focus();
    }
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('litha-coffee-loader')) {
  customElements.define('litha-coffee-loader', LithaCoffeeLoader);
}

export default LithaCoffeeLoader;
