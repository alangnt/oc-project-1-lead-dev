import { Component, Input } from '@angular/core';
import { Indicator } from '../../models/indicator.model';

/**
 * En-tête réutilisable d'une page : un titre et une liste d'indicateurs (libellé + valeur).
 * Composant de présentation : il ne fait qu'afficher ce qu'on lui passe en entrée.
 */
@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  @Input({ required: true }) title!: string;
  @Input() indicators: Indicator[] = [];
}
