import { Routes } from '@angular/router';
import { RemotePlaceholder } from './remote-placeholder.component';

export const REMOTE_PLACEHOLDER_ROUTES: Routes = [
  { path: 'shops', component: RemotePlaceholder },
  { path: 'shops/:slug', component: RemotePlaceholder },
  { path: 'ornaments', component: RemotePlaceholder },
  { path: 'ornaments/:slug', component: RemotePlaceholder },
  { path: 'gold-rates', component: RemotePlaceholder },
];
