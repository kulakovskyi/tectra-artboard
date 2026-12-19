import { EnvironmentProviders, makeEnvironmentProviders, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideTectra } from '@tectra-ng/core/config';
import { provideTxIcons, TX_ICONS } from '@tectra-ng/icons';
import { createTectraPreset, TECTRA_STYLES } from '@tectra-ng/themes';
import { ARTBOARD_PRIMARY, ARTBOARD_SURFACE, ARTBOARD_THEME_KEY } from '../data/app-core.data';
import { ArtboardCoreConfig } from '../types/app-core.interface';

/** Everything the app needs: the router, the tectra theme (orange on stone, remembered between visits) and the icons. */
export function provideArtboardCore(config: ArtboardCoreConfig): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideBrowserGlobalErrorListeners(),
    provideRouter(config.routes, withInMemoryScrolling({ scrollPositionRestoration: 'top' })),
    provideTectra({
      preset: createTectraPreset({ style: TECTRA_STYLES.tectra, primary: ARTBOARD_PRIMARY, surface: ARTBOARD_SURFACE }),
      styles: [TECTRA_STYLES.edge, TECTRA_STYLES.paper],
      storageKey: ARTBOARD_THEME_KEY,
      mode: 'light',
      ripple: true,
    }),
    provideTxIcons(TX_ICONS),
  ]);
}
