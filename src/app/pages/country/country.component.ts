import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, ChangeDetectionStrategy, signal, computed, inject } from '@angular/core';
import { ActivatedRoute, ParamMap, RouterLink } from '@angular/router';
import Chart from 'chart.js/auto';
import { HeaderComponent } from '../../components/header/header.component';
import { TotalCardComponent } from "../../components/total-card/total-card.component";
import { OlympicsService } from "../../services/olympics/olympics.service";
import { OlympicsCountry } from "../../models/olympics";

@Component({
  selector: 'app-country',
  templateUrl: './country.component.html',
  styleUrls: ['./country.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterLink, HeaderComponent, TotalCardComponent]
})
export class CountryComponent implements OnInit {
  private olympicsService = inject(OlympicsService);

  protected pageTitle = signal<string>("");
  private totalEntries = signal<number>(0);
  private totalMedals = signal<number>(0);
  private totalAthletes = signal<number>(0);

  protected errorMessage = signal<string | null>(null);

  public lineChart!: Chart<"line", string[], number>;

  protected totalCards = computed<{ title: string;  value: number }[]>(() => [
    { title: 'Number of entries', value: this.totalEntries() },
    { title: 'Total number of medals', value: this.totalMedals() },
    { title: 'Total number of athletes', value: this.totalAthletes() },
  ]);

  constructor(private route: ActivatedRoute) {
  }

  ngOnInit() {
    this.route.paramMap.subscribe({
      next: (param: ParamMap) => {
        const countryName: string | null = param.get('countryName');

        if (countryName) {
          this.olympicsService.getOlympicsDataByCountry(countryName).subscribe({
            next: (data: OlympicsCountry | undefined) => {
              if (data) {
                this.pageTitle.set(data.country);

                const participations = data.participations;
                this.totalEntries.set(participations.length);

                const yearsList = participations.map(participation => participation.year);
                const medalsCountList = participations.map(participation => participation.medalsCount);
                const athleteCountList = participations.map(participation => participation.athleteCount);

                this.totalMedals.set(medalsCountList.reduce((count, medalsCount) => count + medalsCount));
                this.totalAthletes.set(athleteCountList.reduce((count, athleteCount) => count + athleteCount));

                const medalsCountListString = medalsCountList.map(medalsCount => medalsCount.toString());
                this.buildChart(yearsList, medalsCountListString);
              }
            },
            error: (error: HttpErrorResponse) => this.errorMessage.set(error.message)
          });
        }
      }
    });
  }

  buildChart(years: number[], medals: string[]) {
    this.lineChart = new Chart("countryChart", {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: "medals",
            data: medals,
            backgroundColor: '#0b868f'
          },
        ]
      },
      options: {
        aspectRatio: 2.5
      }
    });
  }
}
