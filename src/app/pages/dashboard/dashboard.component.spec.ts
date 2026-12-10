import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { of } from 'rxjs';
import { HeaderComponent } from '../../components/header/header.component';
import { MedalsPieChartComponent } from '../../components/medals-pie-chart/medals-pie-chart.component';
import { Olympic } from '../../models/olympic.model';
import { DataService } from '../../services/data.service';
import { DashboardComponent } from './dashboard.component';

const OLYMPICS: Olympic[] = [
  { id: 2, country: 'Spain', participations: [{ id: 1, year: 2012, city: 'Londres', medalsCount: 20, athleteCount: 315 }] },
  { id: 1, country: 'Italy', participations: [{ id: 1, year: 2016, city: 'Rio', medalsCount: 28, athleteCount: 375 }] },
];

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterModule.forRoot([])],
      declarations: [DashboardComponent, HeaderComponent, MedalsPieChartComponent],
      providers: [{ provide: DataService, useValue: { getOlympics: () => of(OLYMPICS) } }],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should compute the indicators from the DataService data', () => {
    expect(component.indicators).toEqual([
      { label: 'Number of JOs', value: 2 },
      { label: 'Number of countries', value: 2 },
    ]);
  });

  it('should sort the countries alphabetically', () => {
    expect(component.olympics.map((olympic) => olympic.country)).toEqual(['Italy', 'Spain']);
  });
});
