import { inject, Service } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { OlympicsCountry } from "../../models/olympics";
import { map, Observable } from "rxjs";

const OLYMPICS_DATA_URL = './assets/mock/olympic.json';

@Service()
export class OlympicsService {
  private http = inject(HttpClient);

  getOlympicsData(): Observable<OlympicsCountry[]> {
    return this.http.get<OlympicsCountry[]>(OLYMPICS_DATA_URL);
  }

  getOlympicsDataByCountry(countryName: string): Observable<OlympicsCountry | undefined> {
    return this.http.get<OlympicsCountry[]>(OLYMPICS_DATA_URL).pipe(
      map(countries => countries.find(country => country.country === countryName))
    );
  }
}
