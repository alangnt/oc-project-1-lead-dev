interface Participation {
  id: number;
  year: number;
  city: string;
  medalsCount: number;
  athleteCount: number;
}

export interface OlympicsCountry {
  id: number;
  country: string;
  participations: Participation[];
}
