import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common';

export interface SeoConfig {
  title: string;
  description: string;
  canonical?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  jsonLd?: object;
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);
  private readonly document = inject(DOCUMENT);

  update(config: SeoConfig): void {
    this.titleService.setTitle(config.title);

    this.metaService.updateTag({ name: 'description', content: config.description });
    this.metaService.updateTag({ property: 'og:title', content: config.ogTitle ?? config.title });
    this.metaService.updateTag({
      property: 'og:description',
      content: config.ogDescription ?? config.description,
    });
    this.metaService.updateTag({ property: 'og:type', content: 'website' });

    if (config.ogImage) {
      this.metaService.updateTag({ property: 'og:image', content: config.ogImage });
    }

    if (config.canonical) {
      this.setCanonical(config.canonical);
    }

    if (config.jsonLd) {
      this.injectJsonLd(config.jsonLd);
    }
  }

  private setCanonical(url: string): void {
    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private injectJsonLd(data: object): void {
    const existing = this.document.querySelector('script[data-shell-jsonld]');
    if (existing) existing.remove();

    const script = this.document.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    script.setAttribute('data-shell-jsonld', '');
    script.textContent = JSON.stringify(data);
    this.document.head.appendChild(script);
  }
}
