import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

export type ConcreteMaterialKey = 'cement' | 'volcanic' | 'volcanic-ash';
export type InsulationCoreKey = 'none' | 'eps-white' | 'xps-blue';
export type MaterialTextureKey = ConcreteMaterialKey | 'eps-white' | 'xps-blue';

export interface MaterialPbrSet {
  concreteMaterial: ConcreteMaterialKey;
  insulationCore: InsulationCoreKey;
}

const textureCache = new Map<string, THREE.Texture>();
const loader = new THREE.TextureLoader();

let sharedDracoLoader: DRACOLoader | null = null;

/**
 * Module-level singleton DRACOLoader pointing at self-hosted WASM/JS decoders (/draco/).
 * Reused across route transitions and never disposed per-component.
 */
export function getSharedDracoLoader(): DRACOLoader {
  if (!sharedDracoLoader) {
    sharedDracoLoader = new DRACOLoader();
    sharedDracoLoader.setDecoderPath('/draco/');
    sharedDracoLoader.preload();
  }
  return sharedDracoLoader;
}

function loadCachedTexture(url: string, isColor: boolean): THREE.Texture {
  const key = `${url}:${isColor ? 'srgb' : 'lin'}`;
  const existing = textureCache.get(key);
  if (existing) return existing;
  const tex = loader.load(url);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Loads calibrated physical-scale WebP PBR textures (Albedo + Normal + packed ORM:
 * R = Ambient Occlusion, G = Roughness, B = 0 Metalness).
 */
export function createPhotoDerivedMaterial(matKey: MaterialTextureKey): THREE.MeshStandardMaterial {
  const map = loadCachedTexture(`/models/textures/${matKey}-albedo.webp`, true);
  const normalMap = loadCachedTexture(`/models/textures/${matKey}-normal.webp`, false);
  const ormMap = loadCachedTexture(`/models/textures/${matKey}-orm.webp`, false);

  const isFoam = matKey === 'eps-white' || matKey === 'xps-blue';
  const normalScaleVal =
    matKey === 'eps-white'
      ? 0.28
      : matKey === 'xps-blue'
      ? 0.24
      : matKey === 'volcanic'
      ? 0.72
      : matKey === 'volcanic-ash'
      ? 0.68
      : 0.48;

  return new THREE.MeshStandardMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(normalScaleVal, normalScaleVal),
    roughnessMap: ormMap,
    roughness: 1.0, // ORM green channel carries calibrated 0.76-0.98 matte range
    metalness: 0.0,
    aoMap: ormMap, // ORM red channel carries cavity ambient occlusion
    aoMapIntensity: isFoam ? 0.25 : matKey === 'cement' ? 0.22 : 0.45,
  });
}

export interface ThreeStageOptions {
  showCompareGrid?: boolean;
  gridSize?: number;
  gridDivs?: number;
  envIntensity?: number;
}

export interface ThreeStageHandle {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  disposables: { dispose: () => void }[];
  disposeStage: () => void;
}

/**
 * Clean IKEA-inspired warm neutral architectural studio stage.
 * Zero dark HUD grids or red/orange origin crosshairs in Showroom/Detail viewports.
 */
export function createThreeStage(
  host: HTMLElement,
  width: number,
  height: number,
  options: ThreeStageOptions = {}
): ThreeStageHandle {
  const {
    showCompareGrid = false,
    gridSize = 2.0,
    gridDivs = 10,
    envIntensity = 0.44,
  } = options;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(width, height, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.maxWidth = '100%';
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;
  host.replaceChildren(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = envIntensity;

  const camera = new THREE.PerspectiveCamera(34, width / Math.max(1, height), 0.04, 12);

  const shadowGeom = new THREE.PlaneGeometry(gridSize * 1.4, gridSize * 1.4);
  const shadowMat = new THREE.ShadowMaterial({ opacity: showCompareGrid ? 0.2 : 0.18 });
  const shadowPlane = new THREE.Mesh(shadowGeom, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

  const disposables: { dispose: () => void }[] = [
    shadowGeom,
    shadowMat,
    envTex,
    roomEnv,
    pmrem,
  ];

  if (showCompareGrid) {
    // Minimal 20 cm hairline scale reticle used exclusively on /compare (zero GridHelper in Showroom)
    const step = gridSize / Math.max(2, gridDivs);
    const half = gridSize * 0.5;
    const pts: number[] = [];
    for (let i = -half; i <= half + 1e-4; i += step) {
      pts.push(i, -0.001, -half, i, -0.001, half);
      pts.push(-half, -0.001, i, half, -0.001, i);
    }
    const ticksGeom = new THREE.BufferGeometry();
    ticksGeom.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const ticksMat = new THREE.LineBasicMaterial({ color: 0xd8d3c9, transparent: true, opacity: 0.36 });
    const ticks = new THREE.LineSegments(ticksGeom, ticksMat);
    scene.add(ticks);
    disposables.push(ticksGeom, ticksMat);
  }

  const disposeStage = () => {
    for (const d of disposables) {
      try {
        d.dispose();
      } catch {
        // Ignore disposal errors
      }
    }
    renderer.dispose();
  };

  return { renderer, scene, camera, disposables, disposeStage };
}
