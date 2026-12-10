import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MedalsLineChartComponent } from './medals-line-chart.component';

describe('MedalsLineChartComponent', () => {
  let component: MedalsLineChartComponent;
  let fixture: ComponentFixture<MedalsLineChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MedalsLineChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MedalsLineChartComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('participations', [
      { id: 2, year: 2016, city: 'Rio de Janeiro', medalsCount: 28, athleteCount: 375 },
      { id: 1, year: 2012, city: 'Londres', medalsCount: 28, athleteCount: 372 },
    ]);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should describe the editions in chronological order', () => {
    expect(component.ariaLabel).toContain('2012: 28, 2016: 28');
  });
});
