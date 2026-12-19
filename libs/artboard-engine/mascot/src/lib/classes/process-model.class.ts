import {
  ACESFilmicToneMapping,
  CapsuleGeometry,
  Color,
  DirectionalLight,
  Euler,
  Group,
  HemisphereLight,
  InstancedMesh,
  MathUtils,
  Matrix4,
  MeshStandardMaterial,
  PerspectiveCamera,
  Quaternion,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  PROCESS_COUNTS,
  PROCESS_EXPLODE_CENTER_Y,
  PROCESS_EXPLODE_SHRINK,
  PROCESS_EXPLODE_SPREAD,
  PROCESS_MAX_PIXEL_RATIO,
  PROCESS_MORPH_SECONDS,
} from '../data/process.data';
import { PROCESS_STEPS } from '../functions/process-poses.function';
import { ProcessModelOptions, ProcessPartKind, ProcessPose } from '../types/mascot.interface';

const KINDS: readonly ProcessPartKind[] = ['slab', 'ball', 'pill', 'ring'];

function ease(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** A model made of slabs, balls, pills and rings that rebuilds itself into a new shape for every step of a process. */
export class ProcessModel {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(32, 1, 0.5, 200);
  private readonly stage = new Group();
  private readonly meshes: Record<ProcessPartKind, InstancedMesh>;
  private readonly view: Window | null;
  private readonly reducedMotion: boolean;
  private readonly matrix = new Matrix4();
  private readonly quaternion = new Quaternion();
  private readonly vector = new Vector3();
  private readonly size = new Vector3();
  private readonly colour = new Color();
  private to = 0;
  private changedAt = -Infinity;
  private readonly moves: Record<ProcessPartKind, { from: ProcessPose; to: ProcessPose; delay: number }[]>;
  private explode = 0;
  private exploding = false;
  private pointer = { x: 0, y: 0 };
  private frame = 0;
  private active = false;
  private startedAt = performance.now();

  constructor({ canvas, reducedMotion }: ProcessModelOptions) {
    this.view = canvas.ownerDocument.defaultView;
    this.reducedMotion = reducedMotion;
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.renderer.setPixelRatio(Math.min(this.view?.devicePixelRatio ?? 1, PROCESS_MAX_PIXEL_RATIO));
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.camera.position.set(0, 9, 21);
    this.camera.lookAt(0, 1.4, 0);
    const key = new DirectionalLight(0xffffff, 2.6);
    key.position.set(6, 14, 10);
    const rim = new DirectionalLight(0xc8ff6a, 1.1);
    rim.position.set(-10, 6, -8);
    this.scene.add(new HemisphereLight(0xfff6e6, 0x2a231c, 1.3), key, rim, this.stage);
    const geometries = {
      slab: new RoundedBoxGeometry(1, 1, 1, 3, 0.12),
      ball: new SphereGeometry(0.5, 28, 18),
      pill: new CapsuleGeometry(0.5, 1, 8, 18),
      ring: new TorusGeometry(0.5, 0.16, 14, 36),
    };
    this.meshes = Object.fromEntries(
      KINDS.map((kind) => {
        const mesh = new InstancedMesh(
          geometries[kind],
          new MeshStandardMaterial({ roughness: 0.55, metalness: 0.02 }),
          PROCESS_COUNTS[kind],
        );
        this.stage.add(mesh);
        return [kind, mesh];
      }),
    ) as unknown as Record<ProcessPartKind, InstancedMesh>;
    this.moves = Object.fromEntries(
      KINDS.map((kind) => [kind, PROCESS_STEPS[0][kind].map((item) => ({ from: item, to: item, delay: 0 }))]),
    ) as unknown as Record<ProcessPartKind, { from: ProcessPose; to: ProcessPose; delay: number }[]>;
    this.pose(0);
  }

  resize(width: number, height: number): void {
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.pose((performance.now() - this.startedAt) / 1000);
  }

  setStep(step: number): void {
    const next = Math.max(0, Math.min(PROCESS_STEPS.length - 1, step));
    if (next === this.to) return;
    const time = (performance.now() - this.startedAt) / 1000;
    this.to = next;
    this.changedAt = this.reducedMotion ? -Infinity : time;
    for (const kind of KINDS)
      this.moves[kind] = this.plan(
        this.moves[kind].map((move) => move.to),
        PROCESS_STEPS[next][kind],
      );
  }

  setExplode(on: boolean): void {
    this.exploding = on;
  }

  setPointer(x: number, y: number): void {
    this.pointer = { x: MathUtils.clamp(x, -1, 1), y: MathUtils.clamp(y, -1, 1) };
  }

  setActive(active: boolean): void {
    if (active === this.active) return;
    this.active = active;
    if (active) this.frame = this.view?.requestAnimationFrame(this.loop) ?? 0;
    else if (this.frame) {
      this.view?.cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  }

  dispose(): void {
    this.setActive(false);
    for (const kind of KINDS) {
      this.meshes[kind].geometry.dispose();
      (this.meshes[kind].material as MeshStandardMaterial).dispose();
    }
    this.renderer.dispose();
  }

  private readonly loop = (): void => {
    this.pose((performance.now() - this.startedAt) / 1000);
    this.frame = this.active && this.view ? this.view.requestAnimationFrame(this.loop) : 0;
  };

  private pose(time: number): void {
    const motion = this.reducedMotion ? 0 : 1;
    this.explode += ((this.exploding ? 1 : 0) - this.explode) * 0.08;
    this.stage.rotation.y = MathUtils.lerp(
      this.stage.rotation.y,
      -0.35 + this.pointer.x * 0.45 + Math.sin(time * 0.35) * 0.08 * motion,
      0.05,
    );
    this.stage.rotation.x = MathUtils.lerp(this.stage.rotation.x, this.pointer.y * 0.12, 0.05);
    this.stage.position.y = Math.sin(time * 1.1) * 0.12 * motion;
    this.stage.scale.setScalar(1 - PROCESS_EXPLODE_SHRINK * this.explode);
    let index = 0;
    for (const kind of KINDS) {
      const mesh = this.meshes[kind];
      this.moves[kind].forEach((move, part) => {
        const local = MathUtils.clamp((time - this.changedAt - move.delay) / PROCESS_MORPH_SECONDS, 0, 1);
        const t = ease(local);
        this.place(mesh, part, move.from, move.to, t, Math.sin(local * Math.PI), index, time);
        index++;
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    this.renderer.render(this.scene, this.camera);
  }

  private plan(current: ProcessPose[], targets: readonly ProcessPose[]): { from: ProcessPose; to: ProcessPose; delay: number }[] {
    const visible = (item: ProcessPose) => item.scale[0] > 0.01;
    const free = new Set(current.map((_, slot) => slot));
    const result: { from: ProcessPose; to: ProcessPose; delay: number }[] = current.map((item) => ({ from: item, to: item, delay: 0 }));
    const wanted = targets.filter(visible);
    const heights = wanted.map((item) => item.position[1]);
    const low = Math.min(...heights, 0);
    const span = Math.max(0.5, Math.max(...heights, 0) - low);
    const order = [...wanted].sort((a, b) => a.position[1] - b.position[1]);
    for (const target of order) {
      let best = -1;
      let bestDistance = Infinity;
      for (const slot of free) {
        const source = current[slot];
        const distance = visible(source)
          ? Math.hypot(
              source.position[0] - target.position[0],
              source.position[1] - target.position[1],
              source.position[2] - target.position[2],
            )
          : 1000 + slot;
        if (distance < bestDistance) {
          bestDistance = distance;
          best = slot;
        }
      }
      if (best === -1) break;
      free.delete(best);
      const source = current[best];
      const from = visible(source) ? source : { ...target, scale: [0, 0, 0] as const };
      result[best] = { from, to: target, delay: ((target.position[1] - low) / span) * 0.38 + (best % 4) * 0.02 };
    }
    for (const slot of free) {
      const source = current[slot];
      result[slot] = { from: source, to: { ...source, scale: [0, 0, 0] as const }, delay: 0 };
    }
    return result;
  }

  private place(
    mesh: InstancedMesh,
    part: number,
    a: ProcessPose,
    b: ProcessPose,
    t: number,
    arc: number,
    index: number,
    time: number,
  ): void {
    const lerp = (i: number) => MathUtils.lerp(a.position[i], b.position[i], t);
    const travel = Math.hypot(b.position[0] - a.position[0], b.position[1] - a.position[1], b.position[2] - a.position[2]);
    this.vector.set(lerp(0), lerp(1) + arc * Math.min(1.4, travel * 0.3), lerp(2));
    const open = this.explode;
    if (open > 0.001) {
      const spread = 1 + PROCESS_EXPLODE_SPREAD * open;
      this.vector.set(
        this.vector.x * spread,
        PROCESS_EXPLODE_CENTER_Y + (this.vector.y - PROCESS_EXPLODE_CENTER_Y) * spread,
        this.vector.z * spread,
      );
    }
    const wobble = open * Math.sin(time * 1.3 + index * 1.7) * 0.12;
    const spin = arc * Math.min(0.9, travel * 0.12) + wobble;
    this.quaternion.setFromEuler(
      new Euler(
        MathUtils.lerp(a.rotation[0], b.rotation[0], t) + spin * 0.6,
        MathUtils.lerp(a.rotation[1], b.rotation[1], t) + spin,
        MathUtils.lerp(a.rotation[2], b.rotation[2], t),
      ),
    );
    this.size.set(
      MathUtils.lerp(a.scale[0], b.scale[0], t),
      MathUtils.lerp(a.scale[1], b.scale[1], t),
      MathUtils.lerp(a.scale[2], b.scale[2], t),
    );
    this.matrix.compose(this.vector, this.quaternion, this.size);
    mesh.setMatrixAt(part, this.matrix);
    this.colour.set(a.color).lerp(new Color(b.color), t);
    mesh.setColorAt(part, this.colour);
  }
}
