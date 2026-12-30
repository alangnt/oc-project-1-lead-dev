import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-total-card',
  styleUrl: './total-card.component.scss',
  templateUrl: './total-card.component.html',
})
export class TotalCardComponent {
  title = input.required<string>();
  value = input.required<number>();
}
