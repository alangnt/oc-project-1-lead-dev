# Architecture front-end : TéléSport « Jeux Olympiques »

Application **Angular 18** (NgModule) qui affiche les médailles olympiques par pays. Elle comporte un **dashboard** et une **page détail** par pays.
L'analyse qui a conduit à cette architecture se trouve dans [`notes-architecture.md`](notes-architecture.md).

## 1. Principes

1. **Les pages orchestrent, les composants affichent.** Une page (composant routé) récupère les données, prépare ce qu'il faut afficher et gère la navigation. Un composant de `components/` ne reçoit que des `@Input`, émet des `@Output` et n'injecte aucun service de données.
2. **Toutes les données passent par `services/`.** Aucun composant ne connaît `HttpClient` ni l'URL des données.
3. **Tout est typé.** Les interfaces de `models/` décrivent les données. Il n'y a aucun `any` (règle ESLint en erreur).
4. **Les calculs sont des fonctions pures** (`utils/`), sans état ni dépendance Angular.

## 2. Arborescence

```text
src/
├── app/
│   ├── components/                 Composants de présentation réutilisables
│   │   ├── header/                 Titre de page + liste d'indicateurs (KPI)
│   │   ├── medals-pie-chart/       Pie chart : médailles par pays (clic → id du pays)
│   │   └── medals-line-chart/      Line chart : médailles par édition des JO
│   ├── pages/                      Composants routés (conteneurs)
│   │   ├── dashboard/              Route ""             : KPI globaux + pie chart
│   │   ├── country-detail/         Route "country/:id"  : KPI du pays + line chart
│   │   └── not-found/              Routes "not-found" et "**"
│   ├── services/
│   │   └── data.service.ts         Point d'accès unique aux données (singleton)
│   ├── models/                     Interfaces TypeScript
│   │   ├── olympic.model.ts        Olympic { id, country, participations }
│   │   ├── participation.model.ts  Participation { id, year, city, medalsCount, athleteCount }
│   │   └── indicator.model.ts      Indicator { label, value } : un KPI du header
│   ├── utils/
│   │   └── olympic-stats.utils.ts  Totaux, nombre d'éditions, tris
│   ├── app-routing.module.ts       Déclaration des routes
│   ├── app.module.ts               Déclaration des composants + provideHttpClient()
│   └── app.component.*             Coquille : <router-outlet>
├── assets/mock/olympic.json        Données simulées (« réponse du back-end »)
├── environments/environment*.ts    olympicsUrl : source des données
├── styles/_variables.scss          Palette de couleurs partagée
└── styles.scss                     Styles globaux (base, focus, liens, erreurs)
```

| Dossier | Rôle | Peut dépendre de |
| --- | --- | --- |
| `pages/` | Écrans liés à une route | `services/`, `components/`, `models/`, `utils/`, `Router` |
| `components/` | Briques d'interface réutilisables | `models/`, `utils/` (jamais `services/`) |
| `services/` | Accès aux données | `models/`, `HttpClient`, `environments/` |
| `models/` | Contrat des données | rien |
| `utils/` | Calculs purs | `models/` |

## 3. Schéma

```mermaid
flowchart TD
    Router{{Router}} -->|"/"| Dashboard[DashboardComponent]
    Router -->|"/country/:id"| CountryDetail[CountryDetailComponent]
    Router -->|"/not-found, **"| NotFound[NotFoundComponent]

    Dashboard --> Header[HeaderComponent]
    Dashboard --> Pie[MedalsPieChartComponent]
    CountryDetail --> Header
    CountryDetail --> Line[MedalsLineChartComponent]
    Pie -. "countrySelected(id)" .-> Dashboard
    CountryDetail -. "id inconnu" .-> NotFound

    Dashboard -->|"getOlympics()"| DataService[(DataService<br/>singleton)]
    CountryDetail -->|"getOlympicById(id)"| DataService
    DataService -->|"GET environment.olympicsUrl"| Json[(assets/mock/olympic.json)]
    DataService -.->|"demain"| Api[(API REST)]
```

## 4. Composants et pages

| Classe | Sélecteur | Type | Entrées / sorties | Rôle |
| --- | --- | --- | --- | --- |
| `DashboardComponent` | `app-dashboard` | Page | – | Charge tous les pays, calcule les KPI (nombre de JOs, nombre de pays), trie les pays par nom, navigue vers `/country/:id` au clic. |
| `CountryDetailComponent` | `app-country-detail` | Page | – | Lit `:id` via `ActivatedRoute`, charge le pays, calcule ses KPI (participations, médailles, athlètes) et redirige vers `/not-found` si l'id est inconnu ou non numérique. Contient un lien retour (`routerLink="/"`). |
| `NotFoundComponent` | `app-not-found` | Page | – | Message + lien retour. |
| `HeaderComponent` | `app-header` | Présentation | `@Input() title` (requis), `@Input() indicators: Indicator[]` | Affiche le titre de la page et itère sur les indicateurs (libellé + valeur). |
| `MedalsPieChartComponent` | `app-medals-pie-chart` | Présentation | `@Input() olympics: Olympic[]`, `@Output() countrySelected: number` | Pie chart Chart.js du total de médailles par pays. Émet l'id du pays cliqué. |
| `MedalsLineChartComponent` | `app-medals-line-chart` | Présentation | `@Input() participations: Participation[]` | Line chart Chart.js des médailles par année (triées chronologiquement). |

Les deux composants graphes :
- accèdent au `<canvas>` par `@ViewChild`, jamais par un id global ;
- créent le graphe dans `ngAfterViewInit` et le recréent dans `ngOnChanges` ;
- appellent **`chart.destroy()` dans `ngOnDestroy`** ;
- exposent une description textuelle (`role="img"` + `aria-label`) pour les lecteurs d'écran.

## 5. Le service `DataService`

```ts
@Injectable({ providedIn: 'root' })
export class DataService {
  getOlympics(): Observable<Olympic[]>;
  getOlympicById(id: number): Observable<Olympic | undefined>;
}
```

- **Singleton** : grâce à `providedIn: 'root'`, une seule instance est partagée par toute l'application.
- **Cache** : la requête HTTP est partagée avec `shareReplay(1)`. Le JSON n'est téléchargé qu'une fois, même en naviguant entre les pages. En cas d'erreur, le cache se réinitialise et l'abonnement suivant relance la requête.
- **Erreurs** : le service propage l'erreur. Chaque page l'intercepte dans `subscribe({ error })` et affiche un message (`role="alert"`).
- **Injection** : par le constructeur des pages (`constructor(private readonly dataService: DataService, …)`).

## 6. Flux de données

```text
URL /country/3
  → CountryDetailComponent.ngOnInit()
  → route.paramMap ─map→ Number(id) ─switchMap→ dataService.getOlympicById(3)
  → Olympic | undefined
      ├─ undefined → router.navigate(['/not-found'])
      └─ Olympic   → indicators (utils/) → <app-header> + <app-medals-line-chart>
```

**Destruction des observables (pattern Observer)** : chaque souscription d'une page passe par `takeUntilDestroyed(this.destroyRef)`. Elle se termine automatiquement à la destruction du composant. Le `switchMap` annule la requête précédente si l'id change pendant que le composant est affiché.

## 7. Préparation au back-end

Aujourd'hui `environment.olympicsUrl` vaut `assets/mock/olympic.json`. Pour brancher une API REST :

1. Remplacer l'URL dans `environments/environment*.ts`.
2. Si l'API expose `GET /olympics/:id`, modifier **uniquement** `getOlympicById()` pour l'appeler directement.
3. Si le format de réponse diffère, faire le *mapping* dans le service : les interfaces de `models/` restent le contrat interne.

Les pages, composants et utilitaires **ne changent pas** : ils consomment des `Observable<Olympic…>`, quelle que soit la source.

## 8. Conventions

- Fichiers générés avec Angular CLI (`ng g c components/…`, `ng g s services/…`), avec `--standalone=false` car le projet reste en NgModule. Chaque composant est déclaré dans `app.module.ts`.
- Nommage du style guide Angular : `kebab-case.type.ts`, sélecteurs préfixés `app-`.
- Pas de `any`, pas de `console.log` : contrôlé par `npm run lint`.
- Constantes nommées en tête de fichier ; couleurs partagées dans `styles/_variables.scss`.
- Fichiers courts (le plus long fait moins de 100 lignes).
- Tests unitaires : `npm test` (DataService, pages avec un service simulé, composants).

## 9. Hors périmètre de cette itération

Le responsive complet (grilles 12 / 8 / 4 colonnes), les états *loading* / *empty* et la gestion des données incomplètes sont prévus dans l'exercice suivant (implémentation UI). L'architecture actuelle les accueille sans restructuration : ils se traitent dans les templates des pages et dans de nouveaux composants de `components/`.
