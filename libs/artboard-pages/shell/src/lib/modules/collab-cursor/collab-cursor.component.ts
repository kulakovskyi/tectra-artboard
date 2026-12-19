import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'art-collab-cursor',
  templateUrl: './collab-cursor.component.html',
  styleUrl: './collab-cursor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
})
export class CollabCursorComponent {}
