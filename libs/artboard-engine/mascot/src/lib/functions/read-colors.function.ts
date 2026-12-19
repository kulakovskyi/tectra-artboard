import { MASCOT_COLOR_TOKENS } from '../data/mascot.data';
import { MascotColors } from '../types/mascot.interface';

/** Reads the mascot colours from the current tectra theme under `host`. */
export function readMascotColors(host: HTMLElement): MascotColors {
  const document = host.ownerDocument;
  const probe = document.createElement('span');
  probe.style.display = 'none';
  host.appendChild(probe);
  const entries = Object.entries(MASCOT_COLOR_TOKENS).map(([key, token]) => {
    probe.style.color = `var(${token})`;
    return [key, document.defaultView?.getComputedStyle(probe).color ?? '#000'] as const;
  });
  host.removeChild(probe);
  return Object.fromEntries(entries) as unknown as MascotColors;
}
