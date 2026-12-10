import { Olympic } from '../models/olympic.model';
import { Participation } from '../models/participation.model';

/**
 * Fonctions pures de calcul sur les données olympiques.
 * Sans état ni dépendance Angular : réutilisables par n'importe quelle page et faciles à tester.
 */

/** Nombre total de médailles d'un pays, toutes éditions confondues. */
export function getTotalMedals(olympic: Olympic): number {
  return olympic.participations.reduce((total, participation) => total + participation.medalsCount, 0);
}

/** Nombre total d'athlètes envoyés par un pays, toutes éditions confondues. */
export function getTotalAthletes(olympic: Olympic): number {
  return olympic.participations.reduce((total, participation) => total + participation.athleteCount, 0);
}

/** Nombre de participations d'un pays aux JO. */
export function getParticipationCount(olympic: Olympic): number {
  return olympic.participations.length;
}

/** Nombre d'éditions distinctes des JO présentes dans les données (années uniques). */
export function getEditionCount(olympics: Olympic[]): number {
  const years = olympics.flatMap((olympic) => olympic.participations.map((participation) => participation.year));
  return new Set(years).size;
}

/** Copie des pays triés par ordre alphabétique : même ordre sur toutes les pages. */
export function sortByCountryName(olympics: Olympic[]): Olympic[] {
  return [...olympics].sort((a, b) => a.country.localeCompare(b.country));
}

/** Copie des participations triées par année croissante (axe chronologique des graphes). */
export function sortByYear(participations: Participation[]): Participation[] {
  return [...participations].sort((a, b) => a.year - b.year);
}
