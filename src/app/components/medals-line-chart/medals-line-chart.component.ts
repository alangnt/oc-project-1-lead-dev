import { AfterViewInit, Component, ElementRef, Input, OnChanges, OnDestroy, ViewChild } from '@angular/core';
import Chart from 'chart.js/auto';
import { Participation } from '../../models/participation.model';
import { sortByYear } from '../../utils/olympic-stats.utils';

const LINE_COLOR = '#0b868f';
const LINE_ASPECT_RATIO = 2.5;
const DATASET_LABEL = 'Medals';
const X_AXIS_TITLE = 'Dates';

/**
 * Line chart du nombre de médailles obtenues à chaque édition des JO.
 * Composant de présentation : reçoit les participations d'un pays en entrée.
 */
@Component({
  selector: 'app-medals-line-chart',
  templateUrl: './medals-line-chart.component.html',
  styleUrl: './medals-line-chart.component.scss',
})
export class MedalsLineChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input({ required: true }) participations: Participation[] = [];

  @ViewChild('canvas') private canvas?: ElementRef<HTMLCanvasElement>;
  private chart?: Chart<'line', number[], number>;

  /** Description textuelle du graphe pour les lecteurs d'écran. */
  get ariaLabel(): string {
    const details = sortByYear(this.participations)
      .map((participation) => `${participation.year}: ${participation.medalsCount}`)
      .join(', ');
    return `Line chart of medals per Olympic Games edition. ${details}`;
  }

  ngAfterViewInit(): void {
    this.renderChart();
  }

  ngOnChanges(): void {
    // Le premier rendu a lieu dans ngAfterViewInit, quand le canvas existe.
    if (this.chart) {
      this.renderChart();
    }
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private renderChart(): void {
    if (!this.canvas) {
      return;
    }
    const participations = sortByYear(this.participations);
    this.chart?.destroy();
    this.chart = new Chart(this.canvas.nativeElement, {
      type: 'line',
      data: {
        labels: participations.map((participation) => participation.year),
        datasets: [
          {
            label: DATASET_LABEL,
            data: participations.map((participation) => participation.medalsCount),
            borderColor: LINE_COLOR,
            backgroundColor: LINE_COLOR,
          },
        ],
      },
      options: {
        aspectRatio: LINE_ASPECT_RATIO,
        scales: {
          x: { title: { display: true, text: X_AXIS_TITLE } },
        },
      },
    });
  }
}
