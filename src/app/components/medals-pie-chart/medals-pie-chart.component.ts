import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  ViewChild,
} from '@angular/core';
import Chart from 'chart.js/auto';
import { Olympic } from '../../models/olympic.model';
import { getTotalMedals } from '../../utils/olympic-stats.utils';

const PIE_COLORS = ['#956065', '#b8cbe7', '#89a1db', '#793d52', '#9780a1', '#bfe0f1'];
const PIE_ASPECT_RATIO = 2;
const DATASET_LABEL = 'Medals';

/**
 * Pie chart du nombre total de médailles par pays.
 * Composant de présentation : reçoit les pays en entrée et émet l'id du pays cliqué.
 */
@Component({
  selector: 'app-medals-pie-chart',
  templateUrl: './medals-pie-chart.component.html',
  styleUrl: './medals-pie-chart.component.scss',
})
export class MedalsPieChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input({ required: true }) olympics: Olympic[] = [];
  @Output() countrySelected = new EventEmitter<number>();

  @ViewChild('canvas') private canvas?: ElementRef<HTMLCanvasElement>;
  private chart?: Chart<'pie', number[], string>;

  /** Description textuelle du graphe pour les lecteurs d'écran. */
  get ariaLabel(): string {
    const details = this.olympics.map((olympic) => `${olympic.country}: ${getTotalMedals(olympic)}`).join(', ');
    return `Pie chart of total medals per country. ${details}`;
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
    this.chart?.destroy();
    this.chart = new Chart(this.canvas.nativeElement, {
      type: 'pie',
      data: {
        labels: this.olympics.map((olympic) => olympic.country),
        datasets: [
          {
            label: DATASET_LABEL,
            data: this.olympics.map((olympic) => getTotalMedals(olympic)),
            backgroundColor: PIE_COLORS,
            hoverOffset: 4,
          },
        ],
      },
      options: {
        aspectRatio: PIE_ASPECT_RATIO,
        onClick: (_event, elements) => {
          const clickedOlympic = elements.length > 0 ? this.olympics[elements[0].index] : undefined;
          if (clickedOlympic) {
            this.countrySelected.emit(clickedOlympic.id);
          }
        },
        onHover: (event, elements) => {
          const target = event.native?.target;
          if (target instanceof HTMLElement) {
            target.style.cursor = elements.length > 0 ? 'pointer' : 'default';
          }
        },
      },
    });
  }
}
