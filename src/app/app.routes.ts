import { Routes } from '@angular/router';

import { loadRemoteModule } from '@angular-architects/native-federation';

import { ShellLayoutComponent } from './layout/shell-layout/shell-layout';
import { HomeComponent } from './pages/home/home';

const remoteFeatureRoutes = () => {
  if (typeof window === 'undefined') {
    return import('./remote-placeholder/remote-placeholder.routes')
      .then((m) => m.REMOTE_PLACEHOLDER_ROUTES);
  }
  return loadRemoteModule({
    remoteName: 'remote-app',
    exposedModule: './remote-entry',
  })
    .then((m) => m.HUB_ROUTES)
    .catch(() => []);
};

export const routes: Routes = [
  {
    path: '',
    component: ShellLayoutComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        component: HomeComponent,
      },
      {
        path: '',
        loadChildren: remoteFeatureRoutes,
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
