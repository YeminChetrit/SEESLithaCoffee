# Litha Coffee Loader

> Faites couler le café, pas les performances.

Un indicateur de chargement en fenêtre modale : une machine **Litha Espresso** remplit progressivement un verre de café pendant que votre application charge. Quand tout est prêt, le café est servi et la fenêtre disparaît.

- **Web Component** : aucune dépendance, indépendant de tout framework (React, Vue, Angular, HTML pur).
- **Léger** : environ 10 Ko en gzip, tout le code compris. La machine est dessinée en SVG, le son est synthétisé (aucun fichier audio, aucune image).
- **Durée indéterminée ou progression réelle** de 0 à 100 %.
- **Accessible** : rôle `dialog`, barre `progressbar`, annonces pour lecteurs d'écran, focus géré, `prefers-reduced-motion` respecté.
- Trois boissons (espresso, café long, cappuccino), vapeur, grains, messages humoristiques, ambiance sonore facultative.

Réalisé par l'équipe **SEES** pour la 20ᵉ Nuit de l'Info (défi Litha Espresso Chartres).

## Installation

```bash
npm install sees-litha-coffee-loader
```

Sans bundler :

```html
<script type="module">
  import { LithaCoffeeLoader } from 'https://unpkg.com/sees-litha-coffee-loader';
  new LithaCoffeeLoader().start();
</script>
```

## Utilisation

```js
import { LithaCoffeeLoader } from 'sees-litha-coffee-loader';

const loader = new LithaCoffeeLoader({ drink: 'cappuccino' });

loader.start();          // ouvre la fenêtre, durée indéterminée
loader.setProgress(42);  // progression réelle, de 0 à 100
await loader.stop();     // remplit le verre, « café prêt », puis ferme
```

Avec une promesse (le loader se ferme tout seul, ou tout de suite en cas d'erreur) :

```js
const data = await LithaCoffeeLoader.track(fetch('/api').then((r) => r.json()));
```

Depuis le HTML, l'élément peut aussi être déclaré, puis piloté en JavaScript :

```html
<litha-coffee-loader id="cafe" drink="long"></litha-coffee-loader>
<script type="module">
  import 'sees-litha-coffee-loader';
  document.getElementById('cafe').start();
</script>
```

### React

```jsx
import { CoffeeLoader, useCoffeeLoader } from 'sees-litha-coffee-loader/react';

// Déclaratif : progress omis = durée indéterminée
<CoffeeLoader active={loading} progress={percent} drink="long" />

// Ou impératif
const loader = useCoffeeLoader({ drink: 'espresso' });
loader.start(); /* … */ loader.stop();
```

### Vue 3

```js
import { LithaCoffeeLoader } from 'sees-litha-coffee-loader';
const loader = new LithaCoffeeLoader();
// dans une méthode : loader.start(); await charger(); await loader.stop();
```

### Angular

Importez `sees-litha-coffee-loader` dans un service et appelez `start()` / `stop()`. Aucun module ni `CUSTOM_ELEMENTS_SCHEMA` n'est nécessaire, car le composant crée son propre élément.

## Options

À passer au constructeur, à `start(options)` ou à `configure(options)`.

| Option | Défaut | Description |
|---|---|---|
| `drink` | `'espresso'` | `'espresso'`, `'long'` ou `'cappuccino'` |
| `locale` | `'auto'` | `'fr'` ou `'en'` (auto : lit `<html lang>`, français par défaut) |
| `title` | selon la langue | Titre de la fenêtre |
| `texts` | `null` | Remplace certains textes : `title`, `loading`, `ready`, `close`, `soundOn`, `soundOff` |
| `messages` | messages humoristiques | Tableau de phrases qui défilent ; `false` pour aucun message |
| `messageInterval` | `2600` | Délai entre deux messages (ms, minimum 800) |
| `readyDelay` | `1400` | Temps pendant lequel le café prêt reste affiché avant la fermeture (ms) |
| `autoStop` | `true` | Termine automatiquement quand `setProgress(100)` est atteint |
| `dismissible` | `false` | Affiche un bouton « Fermer » et autorise Échap et le clic sur le fond |
| `sound` | `false` | Ambiance sonore (désactivée par défaut) |
| `soundToggle` | `false` | Affiche un bouton pour activer ou couper le son |
| `colors` | `null` | `green`, `glow`, `coffee`, `crema`, `foam`, `background`, `text`, `backdrop` |
| `container` | `document.body` | Élément dans lequel insérer le composant |
| `zIndex` | `2147483000` | Empilement de la fenêtre |

## Méthodes et propriétés

| | |
|---|---|
| `start(options?)` | Ouvre la fenêtre et démarre en durée indéterminée |
| `setProgress(0–100)` | Passe en progression réelle. `null` revient à la durée indéterminée. Sans effet si le loader est fermé, donc un événement de progression tardif ne le rouvre jamais |
| `stop({ immediate }?)` | Remplit le verre, annonce « café prêt », ferme. Renvoie une promesse résolue à la fermeture |
| `cancel()` | Ferme tout de suite, sans célébration |
| `setMessage(texte)` | Remplace le défilement par un message fixe |
| `configure(options)` | Modifie les options à chaud |
| `destroy()` | Ferme et retire l'élément du DOM |
| `isOpen`, `progress` | État courant (`progress` vaut `null` si la durée est indéterminée) |
| `LithaCoffeeLoader.track(promesse, options?)` | Affiche le loader le temps d'une promesse |

## Événements

`start`, `progress` (`event.detail.value`), `ready`, `cancel`, `close`. Ce sont des `CustomEvent` classiques : `loader.addEventListener('close', …)`.

## Personnalisation CSS

Les couleurs peuvent aussi se changer en CSS, sur l'élément `<litha-coffee-loader>` :

```css
litha-coffee-loader {
  --lce-green: #0b7a44;   /* vert de la machine et de la barre */
  --lce-glow: #7dffd0;    /* liseré lumineux de l'écran */
  --lce-coffee: #2d1608;
  --lce-bg: #fff;         /* fond de la fenêtre */
  --lce-text: #1c1c1c;
  --lce-backdrop: rgba(0, 0, 0, .6);
  --lce-z: 9999;
}
litha-coffee-loader::part(dialog) { border-radius: 8px; }
litha-coffee-loader::part(machine) { filter: saturate(1.2); }
```

## Accessibilité

- La fenêtre est un `role="dialog"` modal, avec focus placé dedans à l'ouverture, piégé pendant l'affichage et restitué à la fermeture.
- La barre est un `role="progressbar"` (avec `aria-valuenow` en progression réelle, sans valeur en durée indéterminée).
- Les lecteurs d'écran entendent « Chargement en cours » puis « Votre café est prêt ! ». Les messages humoristiques sont masqués aux lecteurs d'écran pour ne pas les interrompre.
- Avec `prefers-reduced-motion: reduce`, toutes les animations sont coupées : le verre se remplit par paliers et le pourcentage reste lisible.
- Le défilement de la page est bloqué pendant l'affichage.
- Responsive : la machine s'adapte à la hauteur de l'écran.

## Développement

```bash
npm test        # tests de la logique (node:test, aucune dépendance)
npm run demo    # sert la page demo/index.html
```

La page de démonstration est `demo/index.html`. Elle fonctionne telle quelle sur n'importe quel hébergement statique, par exemple GitHub Pages (Settings → Pages → branche `main`, dossier racine → `/demo/`).

## Publication sur npm

```bash
npm login
npm pack --dry-run      # vérifier le contenu publié (src, README, LICENSE)
npm publish
                        # et publiez avec : npm publish --access public
```

Pensez à compléter `repository` et `homepage` dans `package.json` avec l'adresse de votre dépôt.

## Licence

MIT. Le logo et la machine Litha Espresso appartiennent à leurs propriétaires ; ce paquet en propose une représentation dessinée pour le défi de la Nuit de l'Info 2026.


