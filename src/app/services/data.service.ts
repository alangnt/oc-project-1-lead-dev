import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map, shareReplay } from 'rxjs';
import { environment } from '../../environments/environment';
import { Olympic } from '../models/olympic.model';

/**
 * Point d'accès unique aux données olympiques (Singleton : une instance pour toute l'application).
 *
 * Aujourd'hui les données viennent du mock `assets/mock/olympic.json` ; demain d'une API REST.
 * Seuls ce service et `environment.olympicsUrl` devront changer : les pages et composants
 * ne connaissent ni l'URL ni HttpClient.
 */
@Injectable({
  providedIn: 'root',
})
export class DataService {
  /**
   * Requête HTTP partagée et mise en cache : le JSON n'est téléchargé qu'une fois,
   * quel que soit le nombre de pages qui s'abonnent. En cas d'erreur, le cache est
   * réinitialisé et l'abonnement suivant relance la requête.
   */
  private readonly olympics$: Observable<Olympic[]>;

  constructor(private readonly http: HttpClient) {
    this.olympics$ = this.http.get<Olympic[]>(environment.olympicsUrl).pipe(shareReplay(1));
  }

  /** Tous les pays avec leurs participations. */
  getOlympics(): Observable<Olympic[]> {
    return this.olympics$;
  }

  /** Un pays par son identifiant, ou `undefined` s'il n'existe pas. */
  getOlympicById(id: number): Observable<Olympic | undefined> {
    return this.olympics$.pipe(map((olympics) => olympics.find((olympic) => olympic.id === id)));
  }
}
