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
|---|---|---|
| `/` | Titre « Olympic games app », bulle « Medals per Country », 2 KPI (5 pays, 3 JOs), pie chart. Le clic sur une part ouvre `/country/<nom>`. | [avant-dashboard.png](docs/screenshots/avant-dashboard.png) |
| `/country/Italy` | Bulle « Italy », 3 KPI (3 / 96 / 1128), line chart des médailles par année (la ligne est grise car seul `backgroundColor` est défini), lien « Go back ». | [avant-country-italy.png](docs/screenshots/avant-country-italy.png) |
| `/country/Foo` | **Page cassée** : bulle de titre vide, KPI à 0, graphe vide, aucun message. La console affiche `ERROR TypeError: Cannot read properties of undefined (reading 'country')`. | [avant-country-inconnu.png](docs/screenshots/avant-country-inconnu.png) |
| `/` en mobile (390 px) | Le pie chart devient minuscule (`aspectRatio: 2.5` fixe) et les KPI sont à peine lisibles. | [avant-dashboard-mobile.png](docs/screenshots/avant-dashboard-mobile.png) |
| `/nimporte-quoi` | Page « No corresponding page found » avec un lien retour : OK. | – |

**Console et compilation :**
- toutes les données JSON sont dumpées dans la console à chaque visite du dashboard (`console.log`) ;
- `ng serve` affiche le warning `Option "browserTarget" is deprecated: Use 'buildTarget' instead.`

### 1.3 Arborescence d'origine

```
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
|---|---|---|---|---|
| H1 | Placement | **Appels HTTP directement dans les composants**, et URL du mock dupliquée | `home.component.ts:12,22`, `country.component.ts:13,27` | Brancher une vraie API oblige à modifier chaque page. Le fichier JSON est re-téléchargé à chaque navigation. Impossible de mocker proprement. |
| H2 | Typage | **`any` partout**, aucune interface alors que le modèle est connu | `home.component.ts:22,26,29,30` ; `country.component.ts:16,27,30,32,34-38` | Aucune aide du compilateur, ce qui produit des erreurs à l'exécution (cf. H4). Le `strict: true` de `tsconfig.json` est contourné. |
| H3 | Observables | **Souscriptions jamais détruites**, et `subscribe` imbriqué qui dépend d'un effet de bord : `countryName` est assigné dans le callback de `paramMap` puis lu dans celui de `http.get` | `country.component.ts:25-27`, `home.component.ts:22` | Fuite mémoire. Si le paramètre de route change sans recréer le composant, la page ne se met pas à jour. La signature `subscribe(next, error)` est dépréciée en RxJS 7. |
| H4 | Bug | **Crash sur pays inconnu** : `selectedCountry.country` sans garde, alors que les lignes suivantes utilisent `?.` | `country.component.ts:30-31` | Page blanche, `TypeError` en console, pas de redirection vers « not found » (critère d'acceptation non respecté). |
| H5 | Bug / perf | **Charts Chart.js jamais détruits**, créés via un id DOM global (`new Chart("countryChart")`) | `home.component.ts:42`, `country.component.ts:49` | Fuite d'instances Chart.js à chaque navigation. Couplage au DOM global : deux graphes identiques sur une page entreraient en collision. |
| H6 | Structure | **Route `country/:countryName`** au lieu de `country/:id` (spec US-03) | `app-routing.module.ts:13` ; `home.component.ts:60-61` | URL fragile (espaces : « United States »). Ne correspond pas au contrat d'une future API REST (`GET /olympics/:id`). |

#### Priorité moyenne

| ID | Catégorie | Problème | Preuve | Impact |
|---|---|---|---|---|
| M1 | Duplication | **Bloc d'en-tête copié-collé** (titre + liste de KPI) entre les deux pages | `home.component.html:3-18` vs `country.component.html:1-20` | Chaque évolution du design doit être faite deux fois. C'est exactement le `HeaderComponent` demandé par la spec. |
| M2 | Structure | **Composants « fourre-tout »** : récupération, agrégation, configuration du graphe et navigation dans la même classe (violation du principe de responsabilité unique) | `home.component.ts:21-68`, `country.component.ts:24-66` | Code difficile à tester et à faire évoluer. Les graphes ne sont pas réutilisables. |
| M3 | Bug / UX | **Erreur stockée mais jamais affichée** | `home.component.ts:16,36`, `country.component.ts:19,43` ; aucun usage dans les templates | En cas d'échec réseau, l'utilisateur voit une page vide. |
| M4 | Code mort / lisibilité | Médailles converties en `string` puis reconverties avec `parseInt`. `.map(i => i)` inutile. `.pipe()` vide. Noms peu parlants (`i`, `f`). | `country.component.ts:32,35-38` ; `home.component.ts:22,26,29-30` ; `country.component.ts:27` | Code confus. Le graphe reçoit des chaînes au lieu de nombres (`Chart<"line", string[], number>`, ligne 14). |
| M5 | Template | `{{ pieChart }}` / `{{ lineChart }}` interpolés **dans** la balise `<canvas>` | `home.component.html:19`, `country.component.html:23` | Affiche `[object Object]` comme contenu de repli et n'apporte rien. L'accessibilité du graphe n'est pas gérée (pas d'`aria-label` ni de description). |
| M6 | Styles | **Styles globaux trop larges** : `.center div` et `.split div` stylent *tous* les `div` descendants. `.center` est redéfini dans `not-found.component.scss`. | `styles.scss:6-43`, `not-found.component.scss:1-8` | Effets de bord dès qu'on ajoute un `div` dans ces blocs. Les styles du header devraient être encapsulés dans son composant. |
| M7 | Constantes | Valeurs magiques en dur : couleurs, `aspectRatio: 2.5`, URL, libellés | `home.component.ts:12,49,54` ; `country.component.ts:13,57,62` | Contraire à la contrainte « factorisation des constantes » de la spec. |

#### Priorité basse

| ID | Catégorie | Problème | Preuve | Impact |
|---|---|---|---|---|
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
