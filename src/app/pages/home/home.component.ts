import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {Component, OnInit, ChangeDetectionStrategy, computed, signal, inject} from '@angular/core';
import { Router } from '@angular/router';
import Chart from 'chart.js/auto';
import { HeaderComponent } from '../../components/header/header.component';
import { TotalCardComponent } from '../../components/total-card/total-card.component';
import {OlympicsService} from "../../services/olympics/olympics.service";
import {OlympicsCountry} from "../../models/olympics";

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [HeaderComponent, TotalCardComponent]
})
export class HomeComponent implements OnInit {
  private olympicsService = inject(OlympicsService);

  private totalCountries = signal<number>(0);
  private totalJOs = signal<number>(0);

  protected errorMessage = signal<string | null>(null);

  private olympicUrl = './assets/mock/olympic.json';
  public pieChart!: Chart<"pie", number[], string>;

  protected totalCards = computed<{ title: string;  value: number }[]>(() => [
    { title: "Number of countries", value: this.totalCountries() },
    { title: "Number of JOs", value: this.totalJOs() },
  ]);

  constructor(private router: Router, private http:HttpClient) { }

  ngOnInit() {
    this.olympicsService.getOlympicsData().subscribe({
      next: (data: OlympicsCountry[]) => {
        const totalJOsList = new Set(data.map(country => country.participations.map(participation => participation.year))).size;
        const countriesList = data.map(country => country.country);
        const medalsCountList = data.map(country => country.participations.map(participation => participation.medalsCount));
        const sumMedalsCount = medalsCountList.map(medalsCount => medalsCount.reduce((count, medalsCount) => count + medalsCount, 0));

        this.totalJOs.set(totalJOsList);
        this.totalCountries.set(countriesList.length);

        this.buildPieChart(countriesList, sumMedalsCount);
      },
      error: (error: HttpErrorResponse) => this.errorMessage.set(error.message)
    });
  }

  buildPieChart(countries: string[], sumOfAllMedalsYears: number[]) {
    const pieChart = new Chart("DashboardPieChart", {
      type: 'pie',
      data: {
        labels: countries,
        datasets: [{
          label: 'Medals',
          data: sumOfAllMedalsYears,
          backgroundColor: ['#0b868f', '#adc3de', '#7a3c53', '#8f6263', 'orange', '#94819d'],
          hoverOffset: 4
        }],
      },
      options: {
        aspectRatio: 2.5,
        onClick: (e) => {
          if (e.native) {
            const points = pieChart.getElementsAtEventForMode(e.native, 'point', { intersect: true }, true)
            if (points.length) {
              const firstPoint = points[0];
              const countryName = pieChart.data.labels ? pieChart.data.labels[firstPoint.index] : '';
              this.router.navigate(['country', countryName]);
            }
          }
        }
      }
    });
    this.pieChart = pieChart;
  }
}
