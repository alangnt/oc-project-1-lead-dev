# TéléSport : Jeux Olympiques

Application Angular qui permet de visualiser les performances des pays aux Jeux olympiques :

- **Dashboard** (`/`) : nombre de pays, nombre d'éditions des JO et pie chart du total de médailles par pays. Un clic sur un pays ouvre sa page détail.
- **Détail pays** (`/country/:id`) : nombre de participations, total de médailles, total d'athlètes, et courbe des médailles par édition. Un id inconnu redirige vers `/not-found`.

## Prérequis

- Node.js 20.x LTS (version supportée par Angular 18, fixée dans `.nvmrc` : `nvm install && nvm use`)
- npm

## Installation

```bash
npm install
```

## Scripts

| Commande | Effet |
| --- | --- |
| `npm start` (`ng serve`) | Serveur de développement sur <http://localhost:4200>, rechargé à chaque modification |
| `npm run build` (`ng build`) | Build de production dans `dist/olympic-games-starter` |
| `npm run lint` (`ng lint`) | ESLint : interdit notamment `any` et `console.log` |
| `npm test` (`ng test`) | Tests unitaires Karma/Jasmine (`ng test --watch=false --browsers=ChromeHeadless` en CI) |

## Structure

```text
src/app/
├── components/   composants de présentation réutilisables (header, graphes)
├── pages/        composants routés : dashboard, country-detail, not-found
├── services/     DataService : point d'accès unique aux données
├── models/       interfaces TypeScript (Olympic, Participation, Indicator)
└── utils/        fonctions de calcul pures (totaux, éditions, tris)
```

Les détails (rôle de chaque composant, flux de données, préparation au back-end) sont dans [`ARCHITECTURE.md`](ARCHITECTURE.md). L'analyse du starter code et la justification des choix sont dans [`notes-architecture.md`](notes-architecture.md).

## Décisions techniques

- **NgModule conservé** (comme le starter) ; les composants sont générés avec `ng g c … --standalone=false`.
- **DataService singleton** (`providedIn: 'root'`) avec un cache `shareReplay(1)`. Les données viennent de `assets/mock/olympic.json` via `environment.olympicsUrl`, ce qui permet de passer à une API REST en ne modifiant que le service et l'environnement.
- **Séparation conteneur / présentation** : les pages récupèrent les données, les composants les affichent.
- **Route `/country/:id`** (id numérique) plutôt que le nom du pays : URL stable, alignée sur une future ressource REST.
- **Observables détruits** avec `takeUntilDestroyed`. **Graphes Chart.js détruits** dans `ngOnDestroy`.
- **Typage strict** : `strict` + `strictTemplates`, et zéro `any` contrôlé par ESLint.

## Limites actuelles

- Les données sont simulées (fichier JSON statique) ; aucune persistance côté serveur.
- Le responsive est basique : les grilles 12 / 8 / 4 colonnes de la spécification sont prévues dans l'itération suivante.
- Les états *loading* (squelette) et *empty* (« Aucune donnée ») ne sont pas encore affichés. Seule l'erreur de chargement l'est.
- Le détail par sport est hors périmètre (version ultérieure).
