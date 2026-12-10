# Autoévaluation : Exercice « Définissez l'architecture front-end »

> Fiche d'autoévaluation (étapes 1 à 5), complétée avec des notes pour la session avec le mentor.
> La seconde fiche (« Développez le front-end en utilisant Angular ») concerne l'exercice suivant.

## Étape 1 : Analysez le code existant et repérez les problèmes

| | Indicateur | Notes |
| --- | --- | --- |
| [x] | J'ai analysé tout le starter code | Tous les fichiers de `src/app`, `styles.scss`, `angular.json`, les specs et le README. |
| [x] | ↳ J'ai lancé l'app avec `ng serve` | Warning `browserTarget` déprécié relevé (B5). |
| [x] | ↳ J'ai observé le fonctionnement de l'app | Démo possible : dashboard, clic sur un pays, détail, URL inconnue. Crash constaté sur `/country/Foo` (H4). |
| [x] | J'ai identifié les problèmes dans le starter code | 20 problèmes : [notes-architecture.md §1.4](notes-architecture.md#14-problèmes-identifiés). |
| [x] | ↳ J'ai catégorisé les problèmes | Structure, duplication, typage, placement, observables, code mort, bug, config/docs. |
| [x] | ↳ J'ai priorisé les problèmes selon leur impact | Haute (H1–H6), moyenne (M1–M7), basse (B1–B7). |
| [x] | J'ai rédigé mon analyse dans `notes-architecture.md` | Section 1, avec un commentaire personnel par catégorie. |
| [x] | ↳ J'ai inclus des preuves référencées | Références `fichier:ligne` pour chaque problème, captures dans `docs/screenshots/avant-*.png`, erreur console citée, 29 erreurs ESLint mesurées. |

## Étape 2 : Concevez une nouvelle architecture adaptée

| | Indicateur | Notes |
| --- | --- | --- |
| [x] | J'ai proposé une arborescence réaliste | `components/`, `pages/`, `services/`, `models/`, `utils/` (§2.2). |
| [x] | ↳ J'ai choisi un design pattern adapté | Singleton (`DataService`), conteneur / présentation, Observer (RxJS) (§2.5). |
| [x] | ↳ J'ai identifié les blocs | Pages, composants, services, models, utils (§2.1) ; table de déplacement virtuel des fichiers (§2.3). |
| [x] | ↳ J'ai évité la sur-structuration | Arborescence plate, sans modules feature, sans store, sans `core/` ni `shared/` (§2.7). |
| [x] | J'ai schématisé l'arborescence | Schéma Mermaid (rendu par GitHub) dans les notes (§2.4) et dans `ARCHITECTURE.md`. |
| [x] | J'ai décrit l'arborescence dans `notes-architecture.md` | §2.2 et §2.3. |
| [x] | ↳ J'ai explicité les rôles et responsabilités de chaque dossier | §2.1, et tableau des dépendances autorisées dans `ARCHITECTURE.md` §2. |

## Étape 3 : Refactorisez les composants existants en appliquant l'architecture

| | Indicateur | Notes |
| --- | --- | --- |
| [x] | J'ai séparé les composants | `HeaderComponent`, `MedalsPieChartComponent`, `MedalsLineChartComponent`. |
| [x] | ↳ J'ai identifié le code à sortir dans un composant réutilisable | Bloc titre + KPI dupliqué entre les deux pages → `HeaderComponent`. |
| [x] | ↳ J'ai utilisé le(s) composant(s) réutilisable(s) | Le header est utilisé par le dashboard et la page détail. |
| [x] | J'ai refactoré la base Angular en suivant mon architecture | `home` → `dashboard`, `country` → `country-detail` (`git mv`), route `country/:id`. |
| [x] | ↳ Les imports/exports et selectors sont mis à jour | `app.module.ts`, `app-routing.module.ts` ; sélecteurs `app-dashboard`, `app-country-detail`, etc. |
| [x] | J'ai suivi les bonnes pratiques Angular | Génération via `ng g`, `@ViewChild`, cycle de vie Chart.js, control flow `@if` / `@for`, styles encapsulés. |
| [x] | ↳ J'ai testé que le build est OK avec `ng serve` | `ng serve` et `ng build` sans erreur ni warning ; vérification manuelle des routes. |
| [x] | ↳ J'ai fait des commits atomiques et messages clairs | `docs:`, `chore:`, `refactor:`, `Refactor: séparation des composants`. |
| [x] | Il n'y a aucun « any » dans mon code | Contrôlé par ESLint (`@typescript-eslint/no-explicit-any` en erreur) : `npm run lint` passe. |

## Étape 4 : Externalisez la gestion des données dans un service Angular

| | Indicateur | Notes |
| --- | --- | --- |
| [x] | J'ai créé un DataService | `ng g s services/data`, `providedIn: 'root'`. |
| [x] | ↳ Le service centralise toutes les données | `getOlympics()`, `getOlympicById(id)` ; aucun tableau, URL ni `HttpClient` dans les composants. |
| [x] | ↳ Le service est injecté dans les composants | Par le constructeur de `DashboardComponent` et `CountryDetailComponent`. |
| [x] | J'ai vérifié le bon fonctionnement du service | Tests manuels sur toutes les routes, et tests unitaires (singleton, requête unique grâce au cache, recherche par id). |
| [x] | J'ai géré la destruction des observables | `takeUntilDestroyed(destroyRef)` sur chaque souscription ; `switchMap` au lieu du `subscribe` imbriqué ; `chart.destroy()` dans `ngOnDestroy`. |
| [x] | Je continue de suivre les bonnes pratiques (testing, commits) | `ng test` réparé (16 tests verts) ; commit `Refactor: centralisation des données dans DataService`. |

## Étape 5 : Documentez l'architecture et validez-la

| | Indicateur | Notes |
| --- | --- | --- |
| [x] | J'ai produit une structure claire et documentée dans `ARCHITECTURE.md` | Arborescence, schéma, composants, service, flux de données, préparation au back-end, conventions. |
| [x] | Dans l'architecture que je propose : | |
| [x] | ↳ `services/` centralise l'accès aux données | `DataService` est le seul fichier qui utilise `HttpClient`. |
| [x] | ↳ `models/` avec interfaces TypeScript (zéro `any`) | `Olympic`, `Participation`, `Indicator`. |
| [x] | Mon arborescence est cohérente et lisible pour un autre dev | README réécrit ; la section « Bilan » des notes relie chaque problème à sa résolution. |

## Points à discuter avec le mentor

- Choix de conserver **NgModule** plutôt que de migrer vers les composants *standalone* (Angular 18).
- Le pie chart reste le graphe du dashboard (maquette Figma), alors que le périmètre évoque des barres pour les totaux. À trancher pour l'exercice suivant.
- Le dossier `utils/` (fonctions pures) ne figure pas dans l'arborescence suggérée : je l'ai ajouté pour ne pas mélanger accès aux données et calculs dans `DataService`.
