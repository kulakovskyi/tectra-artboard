import { Routes } from '@angular/router';

export const appRoutes: Routes = [{ path: '', loadChildren: () => import('@artboard-pages/shell').then((m) => m.ARTBOARD_ROUTES) }];
