import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, RouterModule, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { HeaderComponent } from '../../components/header/header.component';
import { MedalsLineChartComponent } from '../../components/medals-line-chart/medals-line-chart.component';
import { Olympic } from '../../models/olympic.model';
import { DataService } from '../../services/data.service';
import { CountryDetailComponent } from './country-detail.component';

const ITALY: Olympic = {
  id: 1,
  country: 'Italy',
  participations: [
    { id: 1, year: 2012, city: 'Londres', medalsCount: 28, athleteCount: 372 },
    { id: 2, year: 2016, city: 'Rio de Janeiro', medalsCount: 28, athleteCount: 375 },
  ],
};

function createComponent(id: string): ComponentFixture<CountryDetailComponent> {
  TestBed.configureTestingModule({
    imports: [RouterModule.forRoot([])],
    declarations: [CountryDetailComponent, HeaderComponent, MedalsLineChartComponent],
    providers: [
      { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ id })) } },
      { provide: DataService, useValue: { getOlympicById: (countryId: number) => of(countryId === 1 ? ITALY : undefined) } },
    ],
  });
  spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
  const fixture = TestBed.createComponent(CountryDetailComponent);
  fixture.detectChanges();
  return fixture;
}

describe('CountryDetailComponent', () => {
  it('should display the indicators of an existing country', () => {
    const component = createComponent('1').componentInstance;
    expect(component.country?.country).toBe('Italy');
    expect(component.indicators).toEqual([
      { label: 'Number of entries', value: 2 },
      { label: 'Total number medals', value: 56 },
      { label: 'Total number of athletes', value: 747 },
    ]);
  });

  it('should redirect to not-found for an unknown id', () => {
    createComponent('999');
    expect(TestBed.inject(Router).navigate).toHaveBeenCalledWith(['/not-found']);
  });

  it('should redirect to not-found for a non numeric id', () => {
    createComponent('abc');
    expect(TestBed.inject(Router).navigate).toHaveBeenCalledWith(['/not-found']);
  });
});
