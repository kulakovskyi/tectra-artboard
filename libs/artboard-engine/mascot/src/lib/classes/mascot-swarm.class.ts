import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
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
  Points,
  Quaternion,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  MASCOT_ASSEMBLY_SPREAD,
  MASCOT_BLINK_EVERY,
  MASCOT_BLINK_LENGTH,
  MASCOT_CLONES,
  MASCOT_DUST_COUNT,
  MASCOT_HOP_LENGTH,
  MASCOT_MAX_PIXEL_RATIO,
  MASCOT_PIVOTS,
  MASCOT_SCATTER_RADIUS,
  MASCOT_SPLIT_OFFSETS,
  MASCOT_WAVE_EVERY,
  MASCOT_WAVE_LENGTH,
} from '../data/mascot.data';
import { DUST_FRAGMENT, DUST_VERTEX } from '../data/mascot-glsl.data';
import { mascotVoxels } from '../functions/mascot-voxels.function';
import { MascotColors, MascotSwarmOptions, MascotVoxel } from '../types/mascot.interface';

function seeded(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function gaussian(random: () => number): number {
  return Math.sqrt(-2 * Math.log(Math.max(random(), 1e-6))) * Math.cos(2 * Math.PI * random());
}

/** The voxel mascot of the kit that gathers itself out of a cloud of dust as `assembly` goes from 0 to 1. */
export class MascotSwarm {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(26, 1, 1, 400);
  private readonly stage = new Group();
  private readonly voxels: MascotVoxel[] = mascotVoxels();
  private readonly mesh: InstancedMesh;
  private readonly material = new MeshStandardMaterial({ roughness: 0.42, metalness: 0.04 });
  private readonly dust: Points;
  private readonly dustMaterial: ShaderMaterial;
  private readonly scatter: Vector3[] = [];
  private readonly spin: Euler[] = [];
  private readonly delay: number[] = [];
  private readonly matrix = new Matrix4();
  private readonly position = new Vector3();
  private readonly rotation = new Quaternion();
  private readonly scale = new Vector3();
  private readonly rim: DirectionalLight;
  private readonly view: Window | null;
  private readonly reducedMotion: boolean;
  private target = 0;
  private baseDistance = 62;
  private zoomOut = 0;
  private assembly = 0;
  private pointer = { x: 0, y: 0 };
  private hopAt = -Infinity;
  private split = 0;
  private roll = 0;
  private charge = 0;
  private cloneTints: Color[] | null = null;
  private tones: Record<string, Color> = {};
  private frame = 0;
  private active = false;
  private startedAt = 0;
  private elapsed = 0;

  constructor({ canvas, colors, reducedMotion }: MascotSwarmOptions) {
    this.view = canvas.ownerDocument.defaultView;
    this.reducedMotion = reducedMotion;
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.renderer.setPixelRatio(Math.min(this.view?.devicePixelRatio ?? 1, MASCOT_MAX_PIXEL_RATIO));
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.camera.position.set(0, 7, 62);
    this.camera.lookAt(0, 5.2, 0);

    const hemisphere = new HemisphereLight(0xffffff, 0xd9cbb8, 1.5);
    const key = new DirectionalLight(0xffffff, 2.3);
    key.position.set(10, 18, 16);
    this.rim = new DirectionalLight(0xffffff, 1.4);
    this.rim.position.set(-14, 6, -10);
    this.scene.add(hemisphere, key, this.rim, this.stage);

    const random = seeded(11);
    this.mesh = new InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, 0.16), this.material, this.voxels.length * MASCOT_CLONES);
    for (let index = 0; index < this.voxels.length; index++) {
      const direction = new Vector3(gaussian(random), gaussian(random) * 0.8, gaussian(random) * 0.6).normalize();
      const reach = MASCOT_SCATTER_RADIUS * (0.45 + random() * 0.75);
      this.scatter.push(direction.multiplyScalar(reach).add(new Vector3(6, 5, 0)));
      this.spin.push(new Euler(random() * 6, random() * 6, random() * 6));
      this.delay.push(random());
    }
    this.stage.add(this.mesh);

    const positions = new Float32Array(MASCOT_DUST_COUNT * 3);
    const seeds = new Float32Array(MASCOT_DUST_COUNT);
    for (let index = 0; index < MASCOT_DUST_COUNT; index++) {
      const trail = random() < 0.45;
      const spread = trail ? 1.4 : 1;
      positions[index * 3] = gaussian(random) * 5.5 * spread + (trail ? 9 + random() * 10 : 0);
      positions[index * 3 + 1] = gaussian(random) * 4.2 + 5 + (trail ? random() * 4 : 0);
      positions[index * 3 + 2] = gaussian(random) * 3.5;
      seeds[index] = random();
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('aSeed', new BufferAttribute(seeds, 1));
    this.dustMaterial = new ShaderMaterial({
      vertexShader: DUST_VERTEX,
      fragmentShader: DUST_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uScatter: { value: 1 },
        uOpacity: { value: 1 },
        uColor: { value: new Color() },
        uPixelRatio: { value: this.renderer.getPixelRatio() },
      },
    });
    this.dust = new Points(geometry, this.dustMaterial);
    this.stage.add(this.dust);
    this.setColors(colors);
    this.pose(0);
  }

  resize(width: number, height: number): void {
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.baseDistance = this.camera.aspect < 0.85 ? 78 : 62;
    this.camera.position.z = this.baseDistance;
    this.camera.updateProjectionMatrix();
    this.pose(this.elapsed);
  }

  setAssembly(value: number): void {
    this.target = MathUtils.clamp(value, 0, 1);
    if (this.reducedMotion) this.assembly = this.target;
    if (!this.active) this.pose(this.elapsed);
  }

  setPointer(x: number, y: number): void {
    this.pointer = { x: MathUtils.clamp(x, -1, 1), y: MathUtils.clamp(y, -1, 1) };
  }

  setColors(colors: MascotColors): void {
    this.tones = {
      body: new Color(colors.body),
      shade: new Color(colors.shade),
      eye: new Color(colors.eye),
      pupil: new Color(colors.pupil),
      glow: new Color(colors.glow),
    };
    this.paint();
    this.dustMaterial.uniforms['uColor'].value = new Color(colors.dust);
    this.rim.color.set(colors.glow);
    if (!this.active) this.pose(this.elapsed);
  }

  hop(): void {
    this.hopAt = this.elapsed;
  }

  setSplit(amount: number, tints: readonly string[] | null = null): void {
    this.split = MathUtils.clamp(amount, 0, 1);
    this.cloneTints = tints ? tints.map((tint) => new Color(tint)) : null;
    this.paint();
  }

  setSpin(angle: number): void {
    this.roll = angle;
  }

  setCharge(amount: number): void {
    this.charge = MathUtils.clamp(amount, 0, 1);
  }

  setActive(active: boolean): void {
    if (active === this.active) return;
    this.active = active;
    if (active) {
      this.startedAt = performance.now() - this.elapsed * 1000;
      this.frame = this.view?.requestAnimationFrame(this.loop) ?? 0;
    } else if (this.frame) {
      this.view?.cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  }

  dispose(): void {
    this.setActive(false);
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.dust.geometry.dispose();
    this.dustMaterial.dispose();
    this.renderer.dispose();
  }

  private paint(): void {
    if (!this.tones['body']) return;
    const count = this.voxels.length;
    for (let clone = 0; clone < MASCOT_CLONES; clone++) {
      const tint = this.cloneTints?.[clone];
      this.voxels.forEach((voxel, index) => {
        const base = this.tones[voxel.tone];
        const colour =
          tint && (voxel.tone === 'body' || voxel.tone === 'shade') ? tint.clone().multiplyScalar(voxel.tone === 'shade' ? 0.7 : 1) : base;
        this.mesh.setColorAt(clone * count + index, colour);
      });
    }
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  private readonly loop = (): void => {
    this.elapsed = (performance.now() - this.startedAt) / 1000;
    this.pose(this.elapsed);
    this.frame = this.active && this.view ? this.view.requestAnimationFrame(this.loop) : 0;
  };

  private pose(time: number): void {
    const motion = this.reducedMotion ? 0 : 1;
    this.assembly = MathUtils.lerp(this.assembly, this.target, this.reducedMotion ? 1 : 0.08);
    const sinceHop = time - this.hopAt;
    const hopping = motion && sinceHop < MASCOT_HOP_LENGTH;
    const hop = hopping ? Math.sin((sinceHop / MASCOT_HOP_LENGTH) * Math.PI) : 0;
    const waveTime = time % MASCOT_WAVE_EVERY;
    const wave = motion && waveTime < MASCOT_WAVE_LENGTH ? Math.sin((waveTime / MASCOT_WAVE_LENGTH) * Math.PI) : 0;
    const blink = motion && time % MASCOT_BLINK_EVERY < MASCOT_BLINK_LENGTH ? 0.12 : 1;
    const step = Math.sin(time * 3.2) * 0.14 * motion;
    const angles: Record<string, number> = {
      armRight: Math.max(wave * (1.15 + Math.sin(time * 14) * 0.25), hop * 1.5),
      armLeft: -hop * 1.5 - Math.sin(time * 1.6) * 0.06 * motion,
      legLeft: step,
      legRight: -step,
      antenna: Math.sin(time * 2.2) * 0.16 * motion,
    };

    this.stage.rotation.y = MathUtils.lerp(this.stage.rotation.y, this.pointer.x * 0.35 + Math.sin(time * 0.4) * 0.08 * motion, 0.06);
    this.stage.rotation.x = MathUtils.lerp(this.stage.rotation.x, this.pointer.y * 0.1, 0.06);
    this.stage.position.y = Math.sin(time * 1.6) * 0.25 * motion + hop * 3.4;
    this.zoomOut += (this.split - this.zoomOut) * 0.12;
    this.camera.position.z = this.baseDistance * (1 + this.zoomOut * 1.35);
    const jitter = this.charge * this.charge;
    this.stage.rotation.z =
      (hopping ? Math.sin((sinceHop / MASCOT_HOP_LENGTH) * Math.PI * 2) * 0.1 : 0) + this.roll + Math.sin(time * 70) * 0.06 * jitter;
    this.stage.position.x = Math.sin(time * 83) * 0.6 * jitter;
    this.rim.intensity = 1.4 + jitter * 4;

    const spread = MASCOT_ASSEMBLY_SPREAD;
    const count = this.voxels.length;
    for (let clone = 0; clone < MASCOT_CLONES; clone++) {
      const offset = MASCOT_SPLIT_OFFSETS[clone];
      const shrink = clone === 0 ? MathUtils.lerp(1, 0.62, this.split) : this.split > 0.01 ? 0.62 : 0;
      const bounce = clone === 0 ? 0 : Math.abs(Math.sin(time * 7 + clone * 1.7)) * 3 * this.split;
      this.voxels.forEach((voxel, index) => {
        const local = MathUtils.clamp((this.assembly - this.delay[index] * spread) / (1 - spread), 0, 1);
        const eased = 1 - Math.pow(1 - local, 3);
        let x = voxel.x;
        let y = voxel.y;
        const pivot = MASCOT_PIVOTS[voxel.part];
        const angle = angles[voxel.part] ?? 0;
        if (pivot && angle) {
          const dx = x - pivot[0];
          const dy = y - pivot[1];
          const signed = voxel.part === 'legLeft' || voxel.part === 'legRight' ? 0 : angle;
          x = pivot[0] + dx * Math.cos(signed) - dy * Math.sin(signed);
          y = pivot[1] + dx * Math.sin(signed) + dy * Math.cos(signed);
        }
        let z = voxel.z;
        if (voxel.part === 'legLeft' || voxel.part === 'legRight') z += Math.sin(angle) * (pivot ? pivot[1] - y : 0);
        if (voxel.part === 'pupil') {
          x += this.pointer.x * 0.35;
          y += this.pointer.y * 0.25;
        }
        const home = this.position.set(x, y, z);
        const drift = this.scatter[index];
        const floatX = Math.sin(time * 0.5 + index) * 0.6;
        const floatY = Math.cos(time * 0.4 + index * 0.7) * 0.6;
        home.set(
          MathUtils.lerp(drift.x + floatX, home.x, eased),
          MathUtils.lerp(drift.y + floatY, home.y, eased),
          MathUtils.lerp(drift.z, home.z, eased),
        );
        const spin = this.spin[index];
        this.rotation.setFromEuler(new Euler(spin.x * (1 - eased), spin.y * (1 - eased), spin.z * (1 - eased)));
        const size = voxel.size * MathUtils.lerp(0.28, 1, eased) * shrink;
        const squash = voxel.part === 'eye' || voxel.part === 'pupil' ? blink : 1;
        home.set(
          home.x * (shrink || 1) + offset[0] * this.split,
          (home.y - 5) * (shrink || 1) + 5 + offset[1] * this.split + bounce,
          home.z * (shrink || 1) + offset[2] * this.split,
        );
        this.scale.set(size, size * squash, size);
        this.matrix.compose(home, this.rotation, this.scale);
        this.mesh.setMatrixAt(clone * count + index, this.matrix);
      });
    }
    this.mesh.instanceMatrix.needsUpdate = true;

    const uniforms = this.dustMaterial.uniforms;
    uniforms['uTime'].value = time;
    uniforms['uScatter'].value = 1 - this.assembly;
    uniforms['uOpacity'].value = MathUtils.lerp(1, 0.55, this.assembly);
    this.renderer.render(this.scene, this.camera);
  }
}
