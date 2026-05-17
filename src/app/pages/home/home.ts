import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SeoService } from '../../shared/services/seo.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomeComponent {
  private readonly seo = inject(SeoService);

  constructor() {
    this.seo.update({
      title: 'GoldBazaar | Discover Shops, Ornaments & Gold Rates',
      description:
        'Explore jewellery shops, premium ornaments, and live gold rates across India with GoldBazaar.',
      canonical: 'http://localhost:4200/',
      ogTitle: 'GoldBazaar',
      ogDescription: 'Discover trusted jewellery shops and live gold prices.',
    });
  }

  readonly features = [
    {
      title: 'Jewellery Shops',
      description: 'Find trusted jewellery stores, compare offers, and explore collections.',
      route: '/shops',
      icon: '🏪',
      cta: 'Explore Shops',
    },

    {
      title: 'Premium Ornaments',
      description: 'Browse curated ornaments with purity, pricing, and category insights.',
      route: '/ornaments',
      icon: '💎',
      cta: 'View Ornaments',
    },

    {
      title: 'Live Gold Rates',
      description: 'Track today’s gold rates, city comparisons, and historical trends.',
      route: '/gold-rates',
      icon: '📈',
      cta: 'Check Rates',
    },
  ];
}
