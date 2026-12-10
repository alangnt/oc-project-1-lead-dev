import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { Olympic } from '../models/olympic.model';
import { DataService } from './data.service';

const OLYMPICS: Olympic[] = [
  { id: 1, country: 'Italy', participations: [] },
  { id: 2, country: 'Spain', participations: [] },
];

describe('DataService', () => {
  let service: DataService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DataService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('should be a singleton provided in root', () => {
    expect(TestBed.inject(DataService)).toBe(service);
  });

  it('should load the olympics only once for several subscribers', () => {
    let firstResult: Olympic[] = [];
    let secondResult: Olympic[] = [];
    service.getOlympics().subscribe((olympics) => (firstResult = olympics));
    service.getOlympics().subscribe((olympics) => (secondResult = olympics));

    httpTesting.expectOne(environment.olympicsUrl).flush(OLYMPICS);

    expect(firstResult).toEqual(OLYMPICS);
    expect(secondResult).toEqual(OLYMPICS);
  });

  it('should find a country by id, or return undefined', () => {
    let found: Olympic | undefined;
    let missing: Olympic | undefined = OLYMPICS[0];
    service.getOlympicById(2).subscribe((olympic) => (found = olympic));
    service.getOlympicById(999).subscribe((olympic) => (missing = olympic));

    httpTesting.expectOne(environment.olympicsUrl).flush(OLYMPICS);

    expect(found?.country).toBe('Spain');
    expect(missing).toBeUndefined();
  });
});
