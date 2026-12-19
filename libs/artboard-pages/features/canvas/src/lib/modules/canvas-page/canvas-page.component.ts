import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BoardComponent, EditorStateService } from '@artboard-pages/shared/editor';
import { BuildSceneComponent } from '../build-scene/build-scene.component';
import { CompanionComponent } from '../companion/companion.component';
import { FinaleComponent } from '../finale/finale.component';
import { HelloSceneComponent } from '../hello-scene/hello-scene.component';
import { SayHelloSceneComponent } from '../say-hello-scene/say-hello-scene.component';
import { TasteFlyerComponent } from '../taste-flyer/taste-flyer.component';
import { TasteSceneComponent } from '../taste-scene/taste-scene.component';

@Component({
  selector: 'art-canvas-page',
  imports: [
    BoardComponent,
    HelloSceneComponent,
    BuildSceneComponent,
    TasteSceneComponent,
    SayHelloSceneComponent,
    CompanionComponent,
    FinaleComponent,
    TasteFlyerComponent,
  ],
  templateUrl: './canvas-page.component.html',
  styleUrl: './canvas-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.canvas--finale]': 'state.finale() > 0.1' },
})
export class CanvasPageComponent {
  protected readonly state = inject(EditorStateService);
}
