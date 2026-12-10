import { Participation } from './participation.model';

/** Un pays et l'ensemble de ses participations aux Jeux olympiques. */
export interface Olympic {
  id: number;
  country: string;
  participations: Participation[];
}
