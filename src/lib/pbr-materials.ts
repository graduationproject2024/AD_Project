import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface MaterialPbrSet {
  concreteMaterial: 'cement' | 'volcanic';
  insulationCore: 'none' | 'eps-white' | 'xps-blue';
}

const textureCache = new Map<string, THREE.Texture>();
const loader = new THREE.TextureLoader();

function loadCachedTexture(url: string, isColor: boolean): THREE.Texture {
  const key = `${url}:${isColor ? 'srgb' : 'lin'}`;
  const existing = textureCache.get(key);
  if (existing) return existing;
  const tex = loader.load(url);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}

export function createPhotoDerivedMaterial(
  matKey: 'cement' | 'volcanic' | 'eps-white' | 'xps-blue',
  macroMode = false
): THREE.MeshStandardMaterial {
  const map = loadCachedTexture(`/models/textures/${matKey}-albedo.webp`, true);
  const normalMap = loadCachedTexture(`/models/textures/${matKey}-normal.png`, false);
  const roughnessMap = loadCachedTexture(`/models/textures/${matKey}-roughness.png`, false);
  const aoMap = loadCachedTexture(`/models/textures/${matKey}-ao.png`, false);

  const isFoam = matKey === 'eps-white' || matKey === 'xps-blue';
  const normalScaleVal = isFoam
    ? 0.42
    : matKey === 'volcanic'
    ? macroMode
      ? 1.05
      : 0.8
    : macroMode
    ? 0.9
    : 0.7;

  return new THREE.MeshStandardMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(normalScaleVal, normalScaleVal),
    roughnessMap,
    roughness: isFoam ? 0.8 : 0.96,
    metalness: 0.01,
    aoMap,
    aoMapIntensity: isFoam ? 0.35 : 0.6,
  });
}

export function createThermalOverlayMaterial(part: 'concrete' | 'core'): THREE.MeshStandardMaterial {
  if (part === 'core') {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color('#2E84B5'),
      emissive: new THREE.Color('#134A6E'),
      emissiveIntensity: 0.35,
      roughness: 0.48,
      metalness: 0.05,
    });
  }
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color('#E85D24'),
    emissive: new THREE.Color('#8C2908'),
    emissiveIntensity: 0.32,
    roughness: 0.55,
    metalness: 0.05,
    transparent: true,
    opacity: 0.62,
  });
}

export interface ThreeStageHandle {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  disposables: { dispose: () => void }[];
  disposeStage: () => void;
}

export function createThreeStage(
  host: HTMLElement,
  width: number,
  height: number,
  gridSize = 1.6,
  gridDivs = 8
): ThreeStageHandle {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(width, height, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.maxWidth = '100%';
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  host.replaceChildren(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.5;

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.04, 12);

  // Subtle architectural masonry grid + #E0521E origin crosshair (DESIGN.md §5.2)
  const grid = new THREE.GridHelper(gridSize, gridDivs, 0x52565e, 0x383b40);
  grid.position.y = -0.001;
  scene.add(grid);

  const crossGeom = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-0.08, 0.0005, 0),
    new THREE.Vector3(0.08, 0.0005, 0),
    new THREE.Vector3(0, 0.0005, -0.08),
    new THREE.Vector3(0, 0.0005, 0.08),
  ]);
  const crossMat = new THREE.LineBasicMaterial({ color: 0xe0521e, transparent: true, opacity: 0.72 });
  const crosshair = new THREE.LineSegments(crossGeom, crossMat);
  scene.add(crosshair);

  const shadowGeom = new THREE.PlaneGeometry(gridSize * 1.4, gridSize * 1.4);
  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.42 });
  const shadowPlane = new THREE.Mesh(shadowGeom, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

  const disposables: { dispose: () => void }[] = [
    grid.geometry,
    ...(Array.isArray(grid.material) ? grid.material : [grid.material]),
    crossGeom,
    crossMat,
    shadowGeom,
    shadowMat,
    envTex,
    roomEnv,
    pmrem,
  ];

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
