import { ChangeDetectionStrategy, Component } from '@angular/core';

import { HeroSectionComponent } from './hero-section/hero-section.component';
import { CategoriesSectionComponent } from './categories-section/categories-section.component';
import { ClipsSectionComponent } from './clips-section/clips-section.component';

@Component({
  standalone: true,
  selector: 'app-home-page',
  imports: [HeroSectionComponent, CategoriesSectionComponent, ClipsSectionComponent],
  template: `
    <app-hero-section />
    <app-categories-section />
    <app-clips-section />
  `,
  styles: [`
    :host {
      display: block;
      background: #fff;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomePage { }
