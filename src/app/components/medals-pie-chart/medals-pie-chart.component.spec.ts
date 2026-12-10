import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MedalsPieChartComponent } from './medals-pie-chart.component';

describe('MedalsPieChartComponent', () => {
  let component: MedalsPieChartComponent;
  let fixture: ComponentFixture<MedalsPieChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MedalsPieChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MedalsPieChartComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('olympics', [
      { id: 1, country: 'Italy', participations: [{ id: 1, year: 2020, city: 'Tokyo', medalsCount: 40, athleteCount: 381 }] },
    ]);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should describe the chart for screen readers', () => {
    expect(component.ariaLabel).toContain('Italy: 40');
  });
});
