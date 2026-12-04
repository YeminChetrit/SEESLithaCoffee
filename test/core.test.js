import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clampProgress, resolveOptions, createState, DRINKS, MESSAGES } from '../src/core.js';

test('clampProgress borne entre 0 et 100 et rejette les non-nombres', () => {
  assert.equal(clampProgress(-5), 0);
  assert.equal(clampProgress(42.5), 42.5);
  assert.equal(clampProgress(250), 100);
  assert.equal(clampProgress('60'), 60);
  assert.equal(clampProgress('abc'), null);
  assert.equal(clampProgress(NaN), null);
  assert.equal(clampProgress(null), null);
});

test('resolveOptions : valeurs par défaut et boisson inconnue', () => {
  const o = resolveOptions({ drink: 'thé' });
  assert.equal(o.drink, 'espresso');
  assert.equal(o.locale, 'fr');
  assert.equal(o.sound, false);
  assert.deepEqual(o.messages, MESSAGES.fr);
});

test('resolveOptions : textes, messages et langue personnalisés', () => {
  const o = resolveOptions({ locale: 'en', title: 'Brewing…', messages: ['Hi'], colors: { green: '#123456' } });
  assert.equal(o.texts.title, 'Brewing…');
  assert.equal(o.texts.ready, 'Your coffee is ready!');
  assert.deepEqual(o.messages, ['Hi']);
  assert.equal(o.colors.green, '#123456');
  assert.deepEqual(resolveOptions({ messages: false }).messages, []);
});

test('resolveOptions : durées sanitisées', () => {
  const o = resolveOptions({ messageInterval: 10, readyDelay: -5 });
  assert.equal(o.messageInterval, 800);
  assert.equal(o.readyDelay, 0);
});

test('chaque boisson définit ses couleurs', () => {
  for (const name of ['espresso', 'long', 'cappuccino']) {
    assert.match(DRINKS[name].coffee, /^#[0-9a-f]{6}$/i);
  }
  assert.ok(DRINKS.cappuccino.foamHeight > 0);
  assert.equal(DRINKS.espresso.foamHeight, 0);
});

test('état : start → durée indéterminée', () => {
  const state = createState({ autoStop: true });
  assert.equal(state.get().status, 'idle');
  state.start();
  assert.deepEqual(state.get(), { status: 'running', progress: null });
});

test('état : setProgress ignoré hors chargement et valeurs invalides', () => {
  const state = createState({ autoStop: true });
  state.setProgress(50);
  assert.equal(state.get().status, 'idle');
  state.start();
  state.setProgress('nope');
  assert.equal(state.get().progress, null);
  state.setProgress(30);
  assert.equal(state.get().progress, 30);
  state.setProgress(null);
  assert.equal(state.get().progress, null);
});

test('état : 100 % termine automatiquement si autoStop', () => {
  const state = createState({ autoStop: true });
  state.start();
  state.setProgress(100);
  assert.deepEqual(state.get(), { status: 'ready', progress: 100 });
});

test('état : 100 % ne termine pas si autoStop est désactivé', () => {
  const settings = { autoStop: false };
  const state = createState(settings);
  state.start();
  state.setProgress(100);
  assert.equal(state.get().status, 'running');
  state.complete();
  assert.equal(state.get().status, 'ready');
});

test('état : complete est idempotent, reset revient à idle, subscribe notifie', () => {
  const state = createState({ autoStop: true });
  const seen = [];
  const unsubscribe = state.subscribe((s) => seen.push(s.status));
  state.start();
  state.complete();
  state.complete();
  state.reset();
  unsubscribe();
  state.start();
  assert.deepEqual(seen, ['running', 'ready', 'idle']);
});
