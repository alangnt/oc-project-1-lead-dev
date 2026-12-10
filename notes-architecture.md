# Notes d'architecture : TéléSport « Jeux Olympiques »

> Document de travail : analyse du starter code (étape 1), puis proposition d'une architecture cible (étape 2).
> Les références `fichier:ligne` pointent vers le **starter code d'origine** (commit `611e823`).

---

## 1. Analyse du starter code

### 1.1 Méthode

1. J'ai lancé l'application avec `ng serve` (Angular 18.2) et parcouru les trois routes : `/`, `/country/:countryName` et une URL inconnue.
2. J'ai ouvert chaque fichier de `src/app`, ainsi que `styles.scss`, `angular.json`, le `README.md` et les fichiers `*.spec.ts`.
3. J'ai observé la console du navigateur et les warnings de compilation.
4. J'ai classé les problèmes par **catégorie** (structure, duplication, typage, placement, observables, code mort, bug, config/docs) et par **priorité** :
   - **Haute** : bug visible ou dette bloquante pour brancher une vraie API ;
   - **Moyenne** : maintenabilité et lisibilité ;
   - **Basse** : propreté, outillage.

### 1.2 Ce que fait l'application (démo)

| Route | Rendu observé | Capture |
| --- | --- | --- |
| `/` | Titre « Olympic games app », bulle « Medals per Country », 2 KPI (5 pays, 3 JOs), pie chart. Le clic sur une part ouvre `/country/<nom>`. | [avant-dashboard.png](docs/screenshots/avant-dashboard.png) |
| `/country/Italy` | Bulle « Italy », 3 KPI (3 / 96 / 1128), line chart des médailles par année (la ligne est grise car seul `backgroundColor` est défini), lien « Go back ». | [avant-country-italy.png](docs/screenshots/avant-country-italy.png) |
| `/country/Foo` | **Page cassée** : bulle de titre vide, KPI à 0, graphe vide, aucun message. La console affiche `ERROR TypeError: Cannot read properties of undefined (reading 'country')`. | [avant-country-inconnu.png](docs/screenshots/avant-country-inconnu.png) |
| `/` sur petit écran (500 px) | Le pie chart rétrécit fortement (`aspectRatio: 2.5` fixe, aucune règle responsive), et le titre « Olympic games app » et la ligne `<hr>` prennent de la place inutilement. | [avant-dashboard-mobile.png](docs/screenshots/avant-dashboard-mobile.png) |
| `/nimporte-quoi` | Page « No corresponding page found » avec un lien retour : OK. | – |

**Console et compilation :**
- toutes les données JSON sont dumpées dans la console à chaque visite du dashboard (`console.log`) ;
- `ng serve` affiche le warning `Option "browserTarget" is deprecated: Use 'buildTarget' instead.`

### 1.3 Arborescence d'origine

```text
src/app/
├── app-routing.module.ts
├── app.module.ts
├── app.component.{ts,html,scss,spec.ts}
└── pages/
    ├── home/        (home.component.*)       ← dashboard : HTTP + calculs + chart + navigation
    ├── country/     (country.component.*)    ← détail : HTTP + calculs + chart
    └── not-found/   (not-found.component.*)
```

Il n'y a **ni `components/`, ni `services/`, ni `models/`**, alors que le `README.md` affirme le contraire.

### 1.4 Problèmes identifiés

#### Priorité haute

| ID | Catégorie | Problème | Preuve | Impact |
| --- | --- | --- | --- | --- |
| H1 | Placement | **Appels HTTP directement dans les composants**, et URL du mock dupliquée | `home.component.ts:12,22`, `country.component.ts:13,27` | Brancher une vraie API oblige à modifier chaque page. Le fichier JSON est re-téléchargé à chaque navigation. Impossible de mocker proprement. |
| H2 | Typage | **`any` partout**, aucune interface alors que le modèle est connu | `home.component.ts:22,26,29,30` ; `country.component.ts:16,27,30,32,34-38` | Aucune aide du compilateur, ce qui produit des erreurs à l'exécution (cf. H4). Le `strict: true` de `tsconfig.json` est contourné. |
| H3 | Observables | **Souscriptions jamais détruites**, et `subscribe` imbriqué qui dépend d'un effet de bord : `countryName` est assigné dans le callback de `paramMap` puis lu dans celui de `http.get` | `country.component.ts:25-27`, `home.component.ts:22` | Fuite mémoire. Si le paramètre de route change sans recréer le composant, la page ne se met pas à jour. La signature `subscribe(next, error)` est dépréciée en RxJS 7. |
| H4 | Bug | **Crash sur pays inconnu** : `selectedCountry.country` sans garde, alors que les lignes suivantes utilisent `?.` | `country.component.ts:30-31` | Page blanche, `TypeError` en console, pas de redirection vers « not found » (critère d'acceptation non respecté). |
| H5 | Bug / perf | **Charts Chart.js jamais détruits**, créés via un id DOM global (`new Chart("countryChart")`) | `home.component.ts:42`, `country.component.ts:49` | Fuite d'instances Chart.js à chaque navigation. Couplage au DOM global : deux graphes identiques sur une page entreraient en collision. |
| H6 | Structure | **Route `country/:countryName`** au lieu de `country/:id` (spec US-03) | `app-routing.module.ts:13` ; `home.component.ts:60-61` | URL fragile (espaces : « United States »). Ne correspond pas au contrat d'une future API REST (`GET /olympics/:id`). |

#### Priorité moyenne

| ID | Catégorie | Problème | Preuve | Impact |
| --- | --- | --- | --- | --- |
| M1 | Duplication | **Bloc d'en-tête copié-collé** (titre + liste de KPI) entre les deux pages | `home.component.html:3-18` vs `country.component.html:1-20` | Chaque évolution du design doit être faite deux fois. C'est exactement le `HeaderComponent` demandé par la spec. |
| M2 | Structure | **Composants « fourre-tout »** : récupération, agrégation, configuration du graphe et navigation dans la même classe (violation du principe de responsabilité unique) | `home.component.ts:21-68`, `country.component.ts:24-66` | Code difficile à tester et à faire évoluer. Les graphes ne sont pas réutilisables. |
| M3 | Bug / UX | **Erreur stockée mais jamais affichée** | `home.component.ts:16,36`, `country.component.ts:19,43` ; aucun usage dans les templates | En cas d'échec réseau, l'utilisateur voit une page vide. |
| M4 | Code mort / lisibilité | Médailles converties en `string` puis reconverties avec `parseInt`. `.map(i => i)` inutile. `.pipe()` vide. Noms peu parlants (`i`, `f`). | `country.component.ts:32,35-38` ; `home.component.ts:22,26,29-30` ; `country.component.ts:27` | Code confus. Le graphe reçoit des chaînes au lieu de nombres (`Chart<"line", string[], number>`, ligne 14). |
| M5 | Template | `{{ pieChart }}` / `{{ lineChart }}` interpolés **dans** la balise `<canvas>` | `home.component.html:19`, `country.component.html:23` | Affiche `[object Object]` comme contenu de repli et n'apporte rien. L'accessibilité du graphe n'est pas gérée (pas d'`aria-label` ni de description). |
| M6 | Styles | **Styles globaux trop larges** : `.center div` et `.split div` stylent *tous* les `div` descendants. `.center` est redéfini dans `not-found.component.scss`. | `styles.scss:6-43`, `not-found.component.scss:1-8` | Effets de bord dès qu'on ajoute un `div` dans ces blocs. Les styles du header devraient être encapsulés dans son composant. |
| M7 | Constantes | Valeurs magiques en dur : couleurs, `aspectRatio: 2.5`, URL, libellés | `home.component.ts:12,49,54` ; `country.component.ts:13,57,62` | Contraire à la contrainte « factorisation des constantes » de la spec. |

#### Priorité basse

| ID | Catégorie | Problème | Preuve | Impact |
| --- | --- | --- | --- | --- |
| B1 | Code mort | `console.log` qui dumpe tout le JSON, plus un `console.log` d'erreur | `home.component.ts:24,35` | Bruit en console et fuite d'informations en production. |
| B2 | Code mort | `Router` injecté mais inutilisé, constructeur vide, fichiers SCSS vides | `country.component.ts:3,21` ; `not-found.component.ts:10` ; `app.component.scss`, `home.component.scss` | Bruit et imports inutiles. |
| B3 | Tests | Specs cassées : test d'un `title` qui n'existe pas, pas de provider `HttpClient`, `describe('DetailComponent')` mal nommé | `app.component.spec.ts:23-34` ; `home.component.spec.ts:11` ; `country.component.spec.ts:6,12` | `ng test` échoue, ce qui empêche toute CI. |
| B4 | Docs | `README.md` obsolète : il mentionne un dossier `core/`, un `olympic.service.ts` et des fichiers `models` inexistants | `README.md:17-25` | Trompe un nouveau développeur. |
| B5 | Config | `browserTarget` déprécié (warning à chaque `ng serve`). Pas d'ESLint, donc `ng lint` est indisponible. | `angular.json:72,75,83` | Warnings permanents. Aucune vérification automatique des `any` et `console.log`. |
| B6 | Config | Dépendances inutilisées (`@angular/platform-server`, `@types/express`) | `package.json` | Installation plus lourde (simple constat, hors périmètre). |
| B7 | A11y / UX | Libellés incohérents (« Date » au lieu de « Dates », « medals » en minuscule). Le titre « Olympic games app » n'apparaît que sur le dashboard. Pas de `aria-label` sur les liens et graphes. | `country.component.html:24,28` ; `country.component.ts:55` ; `home.component.html:1` | Expérience incohérente et accessibilité de base non couverte. |

### 1.5 Commentaires personnels par catégorie

- **Placement / structure** : c'est le problème de fond. Tout vit dans `pages/`, et chaque page est à la fois *service*, *calculateur* et *vue*. Tant que les données viennent d'un JSON statique, cela « marche ». Mais au prochain projet, les données viendront d'une **API REST** : il faudrait alors réécrire chaque page. Il faut un point d'accès unique aux données.
- **Typage** : le modèle de données est simple et stable (`Olympic` → `Participation[]`). Ne pas l'avoir typé est la cause directe du bug H4. Le compilateur aurait signalé l'accès à un `Olympic | undefined`.
- **Observables** : le pattern Observer d'RxJS est mal utilisé. Le `subscribe` imbriqué remplace un simple `switchMap`, et rien n'est désabonné. Je veux une stratégie de destruction explicite (`takeUntilDestroyed`).
- **Duplication** : l'en-tête « titre + indicateurs » est identique sur les deux pages. C'est le candidat idéal pour un composant réutilisable piloté par `@Input`.
- **Graphes** : Chart.js est manipulé « à la main » dans les pages. L'isoler dans des composants de présentation règle à la fois la duplication, le cycle de vie (`destroy()`) et la sélection du canvas (`@ViewChild` au lieu d'un id global).
- **Outillage / docs** : sans linter ni README fiable, la dette reviendra. Je compte ajouter ESLint pour interdire `any` et `console.log` automatiquement.

---

## 2. Architecture cible proposée

### 2.1 Blocs logiques identifiés

| Bloc | Responsabilité | Exemples |
| --- | --- | --- |
| **Pages** (conteneurs) | Liées à une route. Elles récupèrent les données via le service, préparent ce qu'il faut afficher et gèrent la navigation. | Dashboard, Détail pays, Not found |
| **Components** (présentation) | Composants réutilisables. Ils ne reçoivent que des `@Input`, émettent des `@Output`, n'injectent aucun service de données et n'ont aucun accès HTTP. | En-tête (titre + KPI), pie chart, line chart |
| **Services** | Point d'accès **unique** aux données (aujourd'hui le mock JSON, demain l'API REST). | `DataService` |
| **Models** | Interfaces TypeScript qui décrivent les données. | `Olympic`, `Participation`, `Indicator` |
| **Utils** | Fonctions **pures** de calcul (totaux, nombre d'éditions, tri), sans état ni dépendance Angular. | `getTotalMedals()`, `getEditionCount()` |

### 2.2 Arborescence cible

```text
src/app/
├── components/                      ← composants de présentation réutilisables
│   ├── header/                      HeaderComponent        (titre + liste d'indicateurs)
│   ├── medals-pie-chart/            MedalsPieChartComponent (médailles par pays, clic → id)
│   └── medals-line-chart/           MedalsLineChartComponent (médailles par édition)
├── pages/                           ← composants routés (conteneurs)
│   ├── dashboard/                   DashboardComponent      (route "")
│   ├── country-detail/              CountryDetailComponent  (route "country/:id")
│   └── not-found/                   NotFoundComponent       (routes "not-found" et "**")
├── services/
│   └── data.service.ts              DataService (providedIn: 'root')
├── models/
│   ├── olympic.model.ts             interface Olympic
│   ├── participation.model.ts       interface Participation
│   └── indicator.model.ts           interface Indicator { label, value }
├── utils/
│   └── olympic-stats.utils.ts       calculs purs (totaux, éditions, tri)
├── app-routing.module.ts
├── app.module.ts
└── app.component.*                  coquille : <router-outlet>
src/environments/environment*.ts     olympicsUrl (URL des données : mock aujourd'hui, API demain)
src/assets/mock/olympic.json         « réponse backend » simulée
```

L'arborescence est **volontairement plate** (un seul niveau par catégorie) : 3 pages, 3 composants et 1 service ne justifient ni modules « feature », ni dossier `core/` ou `shared/`. La clarté prime.

### 2.3 Déplacement « virtuel » des fichiers et du code

| Origine (starter) | Destination | Remarque |
| --- | --- | --- |
| `pages/home/home.component.*` | `pages/dashboard/dashboard.component.*` | Renommé pour coller à la spec (`DashboardPage`). |
| `pages/country/country.component.*` | `pages/country-detail/country-detail.component.*` | Renommé (`CountryDetailPage`). |
| `pages/not-found/*` | `pages/not-found/*` | Inchangé (nettoyage du constructeur et des styles). |
| Bloc titre + KPI de `home.component.html` et `country.component.html` | `components/header/` | Supprime la duplication M1. |
| `buildPieChart()` de `home.component.ts` | `components/medals-pie-chart/` | Le clic émet un `@Output` (id du pays), la page navigue. |
| `buildChart()` de `country.component.ts` | `components/medals-line-chart/` | Cycle de vie Chart.js géré (`destroy()`). |
| `this.http.get(...)` dans les deux pages | `services/data.service.ts` | Plus aucun `HttpClient` dans les composants. |
| Calculs `reduce` / `Set` dans les pages | `utils/olympic-stats.utils.ts` | Fonctions pures, réutilisables et testables. |
| Objets `any` | `models/*.model.ts` | Typage strict, zéro `any`. |
| `.center` / `.split` dans `styles.scss` | `components/header/header.component.scss` | Styles encapsulés (pas de fuite globale). |
| URL `./assets/mock/olympic.json` (×2) | `environments/environment*.ts` | Une seule source, remplaçable par l'URL de l'API. |

### 2.4 Schéma

```mermaid
flowchart TD
    subgraph Routing["app-routing.module.ts"]
        R1["/"] --> Dashboard
        R2["/country/:id"] --> CountryDetail
        R3["/not-found, **"] --> NotFound
    end

    subgraph Pages["pages/ (conteneurs)"]
        Dashboard[DashboardComponent]
        CountryDetail[CountryDetailComponent]
        NotFound[NotFoundComponent]
    end

    subgraph Components["components/ (présentation)"]
        Header[HeaderComponent]
        Pie[MedalsPieChartComponent]
        Line[MedalsLineChartComponent]
    end

    subgraph Data["services/ + models/ + utils/"]
        DataService["DataService<br/>(singleton, providedIn: 'root')"]
        Utils[olympic-stats.utils.ts]
        Models[(Olympic / Participation / Indicator)]
    end

    Dashboard --> Header
    Dashboard --> Pie
    CountryDetail --> Header
    CountryDetail --> Line
    Pie -- "@Output countrySelected(id)" --> Dashboard
    CountryDetail -- "id invalide → /not-found" --> NotFound

    Dashboard -- "getOlympics()" --> DataService
    CountryDetail -- "getOlympicById(id)" --> DataService
    Dashboard -.-> Utils
    CountryDetail -.-> Utils

    DataService -- "HttpClient GET environment.olympicsUrl" --> Mock[("assets/mock/olympic.json")]
    DataService -. "demain : même interface" .-> API[("API REST")]
```

### 2.5 Design patterns retenus

| Pattern | Où | Pourquoi / gain |
| --- | --- | --- |
| **Singleton** | `DataService` avec `@Injectable({ providedIn: 'root' })` | Une seule instance partagée par toute l'application, donc un seul point de contact avec le back-end. Avec un cache `shareReplay(1)`, le JSON n'est téléchargé **qu'une fois**, même en naviguant entre les pages. |
| **Séparation conteneur / présentation** (Smart / Dumb components) | `pages/` vs `components/` | Les pages savent *d'où* viennent les données ; les composants savent seulement *comment* les afficher. Les composants deviennent réutilisables (le header sert sur deux pages) et faciles à tester. |
| **Observer** (RxJS) | `DataService` renvoie des `Observable` ; les pages s'abonnent | Les données asynchrones (HTTP aujourd'hui, API demain) sont traitées de la même façon. Le `switchMap` sur `paramMap` remplace le `subscribe` imbriqué. La destruction est garantie par `takeUntilDestroyed()`. |
| **Injection de dépendances** | Les pages reçoivent `DataService`, `Router` et `ActivatedRoute` via le constructeur | Découplage, et possibilité de fournir un faux service en test. |

### 2.6 Préparation à l'intégration d'un back-end

- **Tous les accès aux données passent par `services/`**. Aucun composant ne connaît l'URL ni `HttpClient`.
- L'URL vient de `environment.olympicsUrl`. Pour passer à l'API REST, on change l'URL (voire on ajoute un `getOlympicById` qui appelle `GET /olympics/:id`) **sans toucher aux pages ni aux composants**.
- Les **interfaces** (`models/`) forment le contrat avec le back-end. Si l'API renvoie un format différent, on l'adapte dans le service (mapping) et le reste de l'application ne bouge pas.
- La route utilise un **id numérique**, aligné sur une ressource REST.
- La gestion d'erreur (`subscribe({ error })`) est déjà en place dans les pages : elle servira telle quelle pour les erreurs réseau réelles.

### 2.7 Ce que je ne fais pas (pour éviter la sur-structuration)

- Pas de modules « feature » ni de lazy loading : deux pages seulement.
- Pas de store (NgRx, signals store) : un service + RxJS suffit pour des données en lecture seule.
- Pas de dossier `core/` ou `shared/` : `components/`, `pages/`, `services/` et `models/` sont explicites.
- On reste en **NgModule** (comme le starter et le cours). Une migration vers les composants *standalone* reste possible plus tard sans changer l'arborescence.

---

## 3. Bilan : correspondance problème → résolution

> Rempli après le refactoring (étapes 3 et 4) pour garder la cohérence entre ces notes, le code et [`ARCHITECTURE.md`](ARCHITECTURE.md).

**Mesure objective** : à l'ajout d'ESLint (`no-explicit-any`, `no-console`), `ng lint` remontait **29 erreurs** sur le starter. Après refactoring : **0 erreur**.

| ID | Résolution | Où |
| --- | --- | --- |
| H1 | Plus aucun `HttpClient` dans les composants. Un seul `DataService` (singleton, cache `shareReplay(1)`). L'URL est dans `environment.olympicsUrl`. | `services/data.service.ts`, `environments/` |
| H2 | Interfaces `Olympic`, `Participation`, `Indicator`. Zéro `any`, vérifié par ESLint. | `models/` |
| H3 | `paramMap` → `switchMap` → `getOlympicById()` (plus de `subscribe` imbriqué). `takeUntilDestroyed(destroyRef)` sur chaque souscription. Forme `subscribe({ next, error })`. | `pages/*/` |
| H4 | Pays inconnu ou id non numérique → redirection vers `/not-found`, testée en unitaire. | `country-detail.component.ts`, [apres-country-inconnu.png](docs/screenshots/apres-country-inconnu.png) |
| H5 | Canvas via `@ViewChild` (plus d'id global). `chart.destroy()` dans `ngOnDestroy` et avant chaque re-rendu. | `components/medals-*-chart/` |
| H6 | Route `country/:id`. Le clic sur le pie émet l'`id` du pays. | `app-routing.module.ts` |
| M1 | `HeaderComponent` réutilisé par les deux pages (titre + `@for` sur les indicateurs). | `components/header/` |
| M2 | Pages = conteneurs. Composants = présentation. Calculs = `utils/`. Données = `services/`. | toute l'arborescence |
| M3 | Message d'erreur affiché (`role="alert"`). | templates des pages |
| M4 | Calculs numériques purs (`reduce` sur des `number`), noms explicites. | `utils/olympic-stats.utils.ts` |
| M5 | `<canvas role="img" [attr.aria-label]>` avec une description textuelle des données. | composants graphes |
| M6 | `styles.scss` réduit aux règles globales. Styles du header encapsulés. Variables SCSS partagées. | `styles.scss`, `styles/_variables.scss` |
| M7 | Constantes nommées (couleurs, ratios, libellés) en tête de fichier, palette SCSS. | composants graphes, `_variables.scss` |
| B1 | `console.log` supprimés (règle ESLint `no-console`). | – |
| B2 | Injections, constructeurs et SCSS vides supprimés. | – |
| B3 | `ng test` réparé (le `src/test.ts` à base de `require.context` était incompatible avec Angular 18). **16 tests** passent. | `angular.json`, `*.spec.ts` |
| B4 | README réécrit. | `README.md` |
| B5 | `buildTarget`, ESLint ajouté, `target: ES2022` : `ng serve` et `ng build` sans warning. | `angular.json`, `tsconfig.json` |
| B6 | Non traité (hors périmètre, aucun impact fonctionnel). | – |
| B7 | Libellés alignés sur la maquette (« Dates », « Medals »). Focus visible. `aria-label` sur les liens retour. Contraste du texte secondaire relevé (`#595959`). | – |

### Captures après refactoring

| Route | Capture |
| --- | --- |
| `/` | [apres-dashboard.png](docs/screenshots/apres-dashboard.png) |
| `/country/1` | [apres-country-italy.png](docs/screenshots/apres-country-italy.png) |
| `/country/999` → `/not-found` | [apres-country-inconnu.png](docs/screenshots/apres-country-inconnu.png) |
| `/` petit écran (500 px) | [apres-dashboard-mobile.png](docs/screenshots/apres-dashboard-mobile.png) |

### Reste à faire (exercice suivant : implémentation UI)

- Responsive complet (grilles 12 / 8 / 4 colonnes de la spec).
- États *loading* (squelettes) et *empty* (« Aucune donnée »).
- Gestion des données manquantes ou incomplètes dans le JSON.
