import { HttpClient } from '@angular/common/http';
import { Component, DestroyRef, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map, switchMap } from 'rxjs';
import { Indicator } from '../../models/indicator.model';
import { Olympic } from '../../models/olympic.model';
import { getParticipationCount, getTotalAthletes, getTotalMedals } from '../../utils/olympic-stats.utils';

// Temporaire : l'accès aux données sera déplacé dans DataService (étape suivante).
const OLYMPICS_URL = './assets/mock/olympic.json';

/** Page détail d'un pays : KPI du pays et évolution de ses médailles. */
@Component({
  selector: 'app-country-detail',
  templateUrl: './country-detail.component.html',
})
export class CountryDetailComponent implements OnInit {
  country?: Olympic;
  indicators: Indicator[] = [];
  errorMessage?: string;

  constructor(
    private readonly http: HttpClient,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        map((params) => Number(params.get('id'))),
        switchMap((id) =>
          this.http.get<Olympic[]>(OLYMPICS_URL).pipe(map((olympics) => olympics.find((olympic) => olympic.id === id))),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (country) => this.displayCountry(country),
        error: () => (this.errorMessage = 'Unable to load the country data. Please try again later.'),
      });
  }

  private displayCountry(country: Olympic | undefined): void {
    if (!country) {
      this.router.navigate(['/not-found']);
      return;
    }
    this.country = country;
    this.indicators = [
      { label: 'Number of entries', value: getParticipationCount(country) },
      { label: 'Total number medals', value: getTotalMedals(country) },
      { label: 'Total number of athletes', value: getTotalAthletes(country) },
    ];
  }
}
