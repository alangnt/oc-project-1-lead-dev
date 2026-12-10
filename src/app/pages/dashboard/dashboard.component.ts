import { HttpClient } from '@angular/common/http';
import { Component, DestroyRef, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Indicator } from '../../models/indicator.model';
import { Olympic } from '../../models/olympic.model';
import { getEditionCount, sortByCountryName } from '../../utils/olympic-stats.utils';

// Temporaire : l'accès aux données sera déplacé dans DataService (étape suivante).
const OLYMPICS_URL = './assets/mock/olympic.json';

/** Page d'accueil : KPI globaux et pie chart des médailles par pays. */
@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  readonly title = 'Medals per Country';
  olympics: Olympic[] = [];
  indicators: Indicator[] = [];
  errorMessage?: string;

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
    private readonly destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.http
      .get<Olympic[]>(OLYMPICS_URL)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (olympics) => this.displayOlympics(olympics),
        error: () => (this.errorMessage = 'Unable to load the Olympic Games data. Please try again later.'),
      });
  }

  onCountrySelected(countryId: number): void {
    this.router.navigate(['/country', countryId]);
  }

  private displayOlympics(olympics: Olympic[]): void {
    this.olympics = sortByCountryName(olympics);
    this.indicators = [
      { label: 'Number of JOs', value: getEditionCount(olympics) },
      { label: 'Number of countries', value: olympics.length },
    ];
  }
}
