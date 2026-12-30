import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {Component, OnInit, ChangeDetectionStrategy, signal, computed} from '@angular/core';
import { ActivatedRoute, ParamMap, Router, RouterLink } from '@angular/router';
import Chart from 'chart.js/auto';
import { HeaderComponent } from '../../components/header/header.component';
import { TotalCardComponent } from "../../components/total-card/total-card.component";

@Component({
    selector: 'app-country',
    templateUrl: './country.component.html',
    styleUrls: ['./country.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterLink, HeaderComponent, TotalCardComponent]
})
export class CountryComponent implements OnInit {
  protected pageTitle = signal<string>("");
  private totalEntries = signal<number>(0);
  private totalMedals = signal<number>(0);
  private totalAthletes = signal<number>(0);

  private olympicUrl = './assets/mock/olympic.json';
  public lineChart!: Chart<"line", string[], number>;
  public error!: string;

  protected totalCards = computed<{ title: string;  value: number }[]>(() => [
    { title: "Number of entries", value: this.totalEntries() },
    { title: "Total number of medals", value: this.totalMedals() },
    { title: "Total number of athletes", value: this.totalAthletes() },
  ]);

  constructor(private route: ActivatedRoute, private router: Router, private http: HttpClient) {
  }

  ngOnInit() {
    let countryName: string | null = null
    this.route.paramMap.subscribe((param: ParamMap) => countryName = param.get('countryName'));
    this.http.get<any[]>(this.olympicUrl).pipe().subscribe(
      (data) => {
        if (data && data.length > 0) {
          const selectedCountry = data.find((i: any) => i.country === countryName);
          this.pageTitle.set(selectedCountry.country);
          const participations = selectedCountry?.participations.map((i: any) => i);
          this.totalEntries.set(participations?.length ?? 0);
          const years = selectedCountry?.participations.map((i: any) => i.year) ?? [];
          const medals = selectedCountry?.participations.map((i: any) => i.medalsCount.toString()) ?? [];
          this.totalMedals.set(medals.reduce((accumulator: any, item: any) => accumulator + parseInt(item), 0));
          const nbAthletes = selectedCountry?.participations.map((i: any) => i.athleteCount.toString()) ?? []
          this.totalAthletes.set(nbAthletes.reduce((accumulator: any, item: any) => accumulator + parseInt(item), 0));
          this.buildChart(years, medals);
        }
      },
      (error: HttpErrorResponse) => {
        this.error = error.message
      }
    );
  }

  buildChart(years: number[], medals: string[]) {
    const lineChart = new Chart("countryChart", {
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
    this.lineChart = lineChart;
  }
}
