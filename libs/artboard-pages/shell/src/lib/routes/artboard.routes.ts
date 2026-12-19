import { Routes } from '@angular/router';
import { EditorLayoutComponent } from '../modules/editor-layout/editor-layout.component';

export const ARTBOARD_ROUTES: Routes = [
  {
    path: '',
    component: EditorLayoutComponent,
    children: [{ path: '', loadChildren: () => import('@artboard-pages/canvas').then((m) => m.CANVAS_ROUTES) }],
  },
  { path: '**', redirectTo: '' },
];
