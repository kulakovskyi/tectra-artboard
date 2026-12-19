import { ApplicationConfig } from '@angular/core';
import { provideArtboardCore } from '@artboard-pages/shared/app-core';
import { appRoutes } from './app.routes';

export const appConfig: ApplicationConfig = { providers: [provideArtboardCore({ routes: appRoutes })] };
