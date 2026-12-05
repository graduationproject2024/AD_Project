'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Layers,
  Ruler,
  Sun,
  Pause,
  Play,
  Hand,
  Camera,
  Flame,
} from 'lucide-react';
import {
  createPhotoDerivedMaterial,
  createThermalOverlayMaterial,
  createThreeStage,
} from '@/lib/pbr-materials';

export type LightingPreset = 'studio' | 'warehouse' | 'daylight';
export type CameraPreset = 'iso' | 'front' | 'top' | 'macro';

function applyLightingPreset(
  keyLight: THREE.DirectionalLight,
  fillLight: THREE.DirectionalLight,
  rimLight: THREE.DirectionalLight,
  preset: LightingPreset
) {
  if (preset === 'studio') {
    keyLight.color.set('#FFF9F2');
    keyLight.intensity = 2.15;
    fillLight.color.set('#C9D4DE');
    fillLight.intensity = 0.72;
    rimLight.intensity = 0.42;
  } else if (preset === 'warehouse') {
    keyLight.color.set('#EBF2FF');
    keyLight.intensity = 1.85;
    fillLight.color.set('#B5BEC9');
    fillLight.intensity = 0.95;
    rimLight.intensity = 0.3;
  } else {
    keyLight.color.set('#FFF4DF');
    keyLight.intensity = 2.45;
    fillLight.color.set('#B7D4F0');
    fillLight.intensity = 0.85;
    rimLight.intensity = 0.25;
  }
}

interface Product3DViewerProps {
  glbUrl: string;
  concreteMaterial: 'cement' | 'volcanic';
  insulationCore: 'none' | 'eps-white' | 'xps-blue';
  hasExplodedCore: boolean;
  isSandwich?: boolean;
  dimensionsCm: { length: number; height: number; width: number };
  sku: string;
  mainPhoto: string;
  title: string;
  locale: 'ar' | 'en';
  compact?: boolean;
}

export function Product3DViewer({
  glbUrl,
  concreteMaterial,
  insulationCore,
  hasExplodedCore,
  isSandwich = false,
  dimensionsCm,
  sku,
  mainPhoto,
  title,
  locale,
  compact = false,
}: Product3DViewerProps) {
  const isAr = locale === 'ar';
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const lenBadgeRef = useRef<HTMLDivElement>(null);
  const widBadgeRef = useRef<HTMLDivElement>(null);
  const hgtBadgeRef = useRef<HTMLDivElement>(null);

  const [inView, setInView] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(15);
  const [webglError, setWebglError] = useState<string | null>(null);

  const [autoRotate, setAutoRotate] = useState(true);
  const [exploded, setExploded] = useState(false);
  const [thermalMode, setThermalMode] = useState(false);
  const [showDimensions, setShowDimensions] = useState(true);
  const [showPhotoCompare, setShowPhotoCompare] = useState(false);
  const [lighting, setLighting] = useState<LightingPreset>('studio');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('iso');
  const [fullscreen, setFullscreen] = useState(false);
  const [touchUnlocked, setTouchUnlocked] = useState(false);

  const sceneRefs = useRef<{
    camera?: THREE.PerspectiveCamera;
    controls?: OrbitControls;
    keyLight?: THREE.DirectionalLight;
    fillLight?: THREE.DirectionalLight;
    rimLight?: THREE.DirectionalLight;
    loadedGroup?: THREE.Group | null;
    coreNodes: THREE.Mesh[];
    concreteNodes: THREE.Mesh[];
    concretePbr?: THREE.MeshStandardMaterial;
    foamPbr?: THREE.MeshStandardMaterial | null;
    thermalConcreteMat?: THREE.MeshStandardMaterial;
    thermalCoreMat?: THREE.MeshStandardMaterial;
    targetCamPos?: THREE.Vector3 | null;
    targetLookAt?: THREE.Vector3 | null;
    explodeProgress: number;
    explodeTarget: number;
    autoRotate: boolean;
    aspectScale: number;
    showDims: boolean;
    dimsDirty: boolean;
  }>({
    coreNodes: [],
    concreteNodes: [],
    explodeProgress: 0,
    explodeTarget: 0,
    autoRotate: true,
    aspectScale: 1,
    showDims: true,
    dimsDirty: true,
  });

  const lightingRef = useRef<LightingPreset>('studio');
  useEffect(() => {
    lightingRef.current = lighting;
  }, [lighting]);

  useEffect(() => {
    sceneRefs.current.autoRotate = autoRotate;
    if (sceneRefs.current.controls) {
      sceneRefs.current.controls.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  useEffect(() => {
    sceneRefs.current.explodeTarget = exploded ? 1 : 0;
    sceneRefs.current.dimsDirty = true;
  }, [exploded]);

  useEffect(() => {
    sceneRefs.current.showDims = showDimensions;
    sceneRefs.current.dimsDirty = true;
  }, [showDimensions, showPhotoCompare, loading]);

  // Thermal gradient overlay mode
  useEffect(() => {
    const r = sceneRefs.current;
    if (!r.concretePbr) return;
    if (thermalMode) {
      if (!r.thermalConcreteMat) r.thermalConcreteMat = createThermalOverlayMaterial('concrete');
      if (!r.thermalCoreMat) r.thermalCoreMat = createThermalOverlayMaterial('core');
      for (const m of r.concreteNodes) m.material = r.thermalConcreteMat;
      for (const m of r.coreNodes) m.material = r.thermalCoreMat;
    } else {
      for (const m of r.concreteNodes) m.material = r.concretePbr;
      if (r.foamPbr) {
        for (const m of r.coreNodes) m.material = r.foamPbr;
      }
    }
  }, [thermalMode]);

  // Escape exits fullscreen cleanly
  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen]);

  // Apply lighting preset dynamically
  useEffect(() => {
    const r = sceneRefs.current;
    if (!r.keyLight || !r.fillLight || !r.rimLight) return;
    applyLightingPreset(r.keyLight, r.fillLight, r.rimLight, lighting);
  }, [lighting]);

  const applyCameraPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    const r = sceneRefs.current;
    const s = r.aspectScale || 1;
    const hHalf = (dimensionsCm.height / 100) * 0.5;
    if (preset === 'iso') {
      r.targetCamPos = new THREE.Vector3(0.42 * s, 0.34 * s, 0.44 * s);
      r.targetLookAt = new THREE.Vector3(0, hHalf, 0);
    } else if (preset === 'front') {
      r.targetCamPos = new THREE.Vector3(0.0, hHalf + 0.04, 0.54 * s);
      r.targetLookAt = new THREE.Vector3(0, hHalf, 0);
    } else if (preset === 'top') {
      r.targetCamPos = new THREE.Vector3(0.0, 0.6 * s, 0.08);
      r.targetLookAt = new THREE.Vector3(0, hHalf, 0);
    } else if (preset === 'macro') {
      setAutoRotate(false);
      r.targetCamPos = new THREE.Vector3(0.24, hHalf + 0.09, 0.22);
      r.targetLookAt = new THREE.Vector3(0.06, hHalf + 0.03, 0.04);
    }
  };

  const adjustZoom = (factor: number) => {
    const r = sceneRefs.current;
    if (!r.camera || !r.controls) return;
    setAutoRotate(false);
    const offset = r.camera.position.clone().sub(r.controls.target);
    const nextLen = THREE.MathUtils.clamp(offset.length() * factor, 0.22, 1.5);
    offset.setLength(nextLen);
    r.targetCamPos = r.controls.target.clone().add(offset);
    r.targetLookAt = r.controls.target.clone();
  };

  const rotateBy90 = () => {
    const r = sceneRefs.current;
    if (!r.camera || !r.controls) return;
    setAutoRotate(false);
    const offset = r.camera.position.clone().sub(r.controls.target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI * 0.5);
    r.targetCamPos = r.controls.target.clone().add(offset);
    r.targetLookAt = r.controls.target.clone();
  };

  // Lazy mount via IntersectionObserver
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: '250px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Main Three.js WebGL scene setup & disposal
  useEffect(() => {
    if (!inView || !canvasHostRef.current) return;
    setCameraPreset('iso');
    setThermalMode(false);
    setExploded(false);
    sceneRefs.current.targetCamPos = null;
    sceneRefs.current.targetLookAt = null;
    sceneRefs.current.explodeProgress = 0;
    sceneRefs.current.explodeTarget = 0;

    const host = canvasHostRef.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) setAutoRotate(false);

    const w = host.clientWidth || 640;
    const h = host.clientHeight || 460;
    const calcAspectScale = (cw: number, ch: number) => {
      const ratio = cw / Math.max(1, ch);
      return cw < 540 || ratio < 1.15 ? Math.min(1.56, Math.max(1.12, 1.24 / Math.max(ratio, 0.72))) : 1.0;
    };
    const aspectScale = calcAspectScale(w, h);
    sceneRefs.current.aspectScale = aspectScale;

    let stage: ReturnType<typeof createThreeStage>;
    try {
      stage = createThreeStage(host, w, h, 1.6, 8);
    } catch {
      setWebglError('WebGL unavailable');
      setLoading(false);
      return;
    }

    const { renderer, scene, camera } = stage;
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('WebGL context lost');
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const hMid = (dimensionsCm.height / 100) * 0.5;
    camera.position.set(0.42 * aspectScale, 0.34 * aspectScale, 0.44 * aspectScale);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, hMid, 0);
    controls.enableDamping = !reducedMotion;
    controls.dampingFactor = 0.06;
    controls.minDistance = 0.22;
    controls.maxDistance = 1.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.autoRotate = !reducedMotion && sceneRefs.current.autoRotate;
    controls.autoRotateSpeed = 0.85;
    controls.addEventListener('start', () => {
      sceneRefs.current.targetCamPos = null;
      sceneRefs.current.targetLookAt = null;
      sceneRefs.current.dimsDirty = true;
      setAutoRotate(false);
    });
    controls.addEventListener('change', () => {
      sceneRefs.current.dimsDirty = true;
    });

    // Studio Lighting
    const keyLight = new THREE.DirectionalLight('#FFF9F2', 2.15);
    keyLight.position.set(1.2, 1.8, 1.1);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.4;
    keyLight.shadow.camera.far = 4.5;
    keyLight.shadow.camera.left = -0.5;
    keyLight.shadow.camera.right = 0.5;
    keyLight.shadow.camera.top = 0.5;
    keyLight.shadow.camera.bottom = -0.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#C9D4DE', 0.72);
    fillLight.position.set(-1.3, 0.9, -0.8);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#E85D24', 0.42);
    rimLight.position.set(0.1, 0.6, -1.5);
    scene.add(rimLight);
    applyLightingPreset(keyLight, fillLight, rimLight, lightingRef.current);

    sceneRefs.current.camera = camera;
    sceneRefs.current.controls = controls;
    sceneRefs.current.keyLight = keyLight;
    sceneRefs.current.fillLight = fillLight;
    sceneRefs.current.rimLight = rimLight;

    let disposed = false;
    let loadedGroup: THREE.Group | null = null;
    const ownedMaterials: THREE.Material[] = [];

    setLoading(true);
    setLoadProgress(30);
    const gltfLoader = new GLTFLoader();
    gltfLoader.load(
      glbUrl,
      (gltf) => {
        if (disposed) {
          gltf.scene.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) (obj as THREE.Mesh).geometry.dispose();
          });
          return;
        }
        loadedGroup = gltf.scene;
        const concreteMat = createPhotoDerivedMaterial(concreteMaterial);
        ownedMaterials.push(concreteMat);
        let foamMat: THREE.MeshStandardMaterial | null = null;
        if (insulationCore !== 'none') {
          foamMat = createPhotoDerivedMaterial(insulationCore);
          ownedMaterials.push(foamMat);
        }

        const concreteNodes: THREE.Mesh[] = [];
        const coreNodes: THREE.Mesh[] = [];

        loadedGroup.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.castShadow = true;
            m.receiveShadow = true;
            if (m.geometry.attributes.uv && !m.geometry.attributes.uv1) {
              m.geometry.setAttribute('uv1', m.geometry.attributes.uv);
            }
            if (m.name === 'InsulationCore' && foamMat) {
              m.material = foamMat;
              coreNodes.push(m);
            } else {
              m.material = concreteMat;
              concreteNodes.push(m);
            }
          }
        });

        sceneRefs.current.loadedGroup = loadedGroup;
        sceneRefs.current.concreteNodes = concreteNodes;
        sceneRefs.current.coreNodes = coreNodes;
        sceneRefs.current.concretePbr = concreteMat;
        sceneRefs.current.foamPbr = foamMat;
        sceneRefs.current.dimsDirty = true;
        scene.add(loadedGroup);
        setLoadProgress(100);
        setLoading(false);
      },
      (evt) => {
        if (evt.total > 0) {
          setLoadProgress(Math.min(95, Math.round((evt.loaded / evt.total) * 100)));
        }
      },
      () => {
        if (!disposed) {
          setWebglError('3D model load failed');
          setLoading(false);
        }
      }
    );

    const ro = new ResizeObserver(() => {
      if (!host) return;
      const nw = host.clientWidth || 640;
      const nh = host.clientHeight || 460;
      sceneRefs.current.aspectScale = calcAspectScale(nw, nh);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh, false);
      sceneRefs.current.dimsDirty = true;
    });
    ro.observe(host);

    // Pre-allocated projection vectors (zero per-frame allocations, zero React state churn)
    const halfL = dimensionsCm.length / 200;
    const halfW = dimensionsCm.width / 200;
    const fullH = dimensionsCm.height / 100;
    const anchorLen = new THREE.Vector3(0, -0.016, halfW + 0.045);
    const anchorWid = new THREE.Vector3(halfL + 0.058, fullH * 0.42, -halfW * 0.38);
    const anchorHgt = new THREE.Vector3(-halfL - 0.145, fullH * 0.72, -halfW * 0.18);
    const tmpVec = new THREE.Vector3();

    const positionBadge = (el: HTMLDivElement | null, anchor: THREE.Vector3, cw: number, ch: number) => {
      if (!el) return;
      tmpVec.copy(anchor).project(camera);
      if (tmpVec.z > 1) {
        el.style.opacity = '0';
        return;
      }
      const x = THREE.MathUtils.clamp(((tmpVec.x + 1) / 2) * cw, 64, cw - 64);
      const y = THREE.MathUtils.clamp(((-tmpVec.y + 1) / 2) * ch, 26, ch - 48);
      el.style.opacity = '1';
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    };

    let rafId = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const r = sceneRefs.current;

      if (r.targetCamPos && r.targetLookAt) {
        camera.position.lerp(r.targetCamPos, 0.12);
        controls.target.lerp(r.targetLookAt, 0.12);
        r.dimsDirty = true;
        if (camera.position.distanceTo(r.targetCamPos) < 0.004) {
          r.targetCamPos = null;
          r.targetLookAt = null;
        }
      }

      if (r.coreNodes.length > 0 && Math.abs(r.explodeProgress - r.explodeTarget) > 0.001) {
        r.explodeProgress += (r.explodeTarget - r.explodeProgress) * (reducedMotion ? 1.0 : 0.12);
        const offsetY = r.explodeProgress * (isSandwich ? 0.16 : 0.19);
        for (const m of r.coreNodes) m.position.y = offsetY;
        r.dimsDirty = true;
      }

      if (controls.autoRotate) r.dimsDirty = true;
      controls.update();
      renderer.render(scene, camera);

      if (r.dimsDirty && r.showDims) {
        r.dimsDirty = false;
        const cw = host.clientWidth || w;
        const ch = host.clientHeight || h;
        positionBadge(lenBadgeRef.current, anchorLen, cw, ch);
        positionBadge(widBadgeRef.current, anchorWid, cw, ch);
        positionBadge(hgtBadgeRef.current, anchorHgt, cw, ch);
      }
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      if (loadedGroup) {
        loadedGroup.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            (obj as THREE.Mesh).geometry.dispose();
          }
        });
      }
      ownedMaterials.forEach((m) => m.dispose());
      if (sceneRefs.current.thermalConcreteMat) {
        sceneRefs.current.thermalConcreteMat.dispose();
        sceneRefs.current.thermalConcreteMat = undefined;
      }
      if (sceneRefs.current.thermalCoreMat) {
        sceneRefs.current.thermalCoreMat.dispose();
        sceneRefs.current.thermalCoreMat = undefined;
      }
      sceneRefs.current.concreteNodes = [];
      sceneRefs.current.coreNodes = [];
      sceneRefs.current.loadedGroup = null;
      stage.disposeStage();
    };
  }, [inView, glbUrl, concreteMaterial, insulationCore, isSandwich, dimensionsCm.height, dimensionsCm.length, dimensionsCm.width]);

  return (
    <div
      ref={containerRef}
      className={`relative border border-[#383B40] bg-[#1C1E22] text-[#F3F1EC] select-none overflow-hidden ${
        fullscreen ? 'fixed inset-0 z-[120]' : 'w-full'
      }`}
    >
      {/* Top HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#383B40] bg-[#2B2E33] px-3 py-2 text-xs">
        <div className="flex items-center gap-2 font-mono-spec" dir="ltr">
          <span className="inline-block h-2 w-2 rounded-full bg-[#E85D24]" />
          <span className="font-semibold text-[#F3F1EC]">{sku}</span>
          <span className="text-[#A8A59E]">
            {dimensionsCm.width}×{dimensionsCm.height}×{dimensionsCm.length} cm
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {(['iso', 'front', 'top', 'macro'] as CameraPreset[]).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => applyCameraPreset(preset)}
              className={`min-h-[44px] rounded-[2px] px-3 text-[11px] font-medium cursor-pointer transition-colors ${
                cameraPreset === preset
                  ? 'bg-[#E85D24] text-[#1C1E22] font-bold'
                  : 'bg-[#383B40] text-[#F3F1EC] hover:bg-[#52565E]'
              }`}
            >
              {preset === 'iso'
                ? isAr ? 'منظور 3D' : '3D Iso'
                : preset === 'front'
                ? isAr ? 'واجهة' : 'Front'
                : preset === 'top'
                ? isAr ? 'الفتحات' : 'Top Voids'
                : isAr ? 'فحص الخامة' : 'Macro Texture'}
            </button>
          ))}
        </div>
      </div>

      {/* 3D Canvas Stage */}
      <div
        role="img"
        aria-label={`${title} (${sku}, ${dimensionsCm.width}x${dimensionsCm.height}x${dimensionsCm.length} cm)`}
        className={`relative w-full bg-[radial-gradient(circle_at_center,#2B2E33_0%,#1C1E22_75%)] ${
          fullscreen
            ? 'h-[calc(100vh-124px)]'
            : compact
            ? 'h-[320px] sm:h-[380px]'
            : 'h-[clamp(300px,46svh,420px)] lg:h-[520px]'
        }`}
      >
        {webglError ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center bg-[#F3F1EC] text-[#1C1E22]">
            <img src={mainPhoto} alt={title} className="max-h-60 object-contain mb-3" />
            <div className="rounded-[2px] border border-[#B56B00] bg-[#F7EFE0] px-3 py-1.5 text-xs font-medium text-[#8A5000]">
              {isAr
                ? 'تم تفعيل العرض الفوتوغرافي الهندسي البديل (WebGL غير متاح على هذا المتصفح).'
                : '3D WebGL paused — displaying studio photographic plate.'}
            </div>
          </div>
        ) : (
          <>
            <div
              ref={canvasHostRef}
              className={`h-full w-full ${touchUnlocked ? 'touch-none' : 'touch-pan-y lg:touch-none'}`}
            />

            {loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1C1E22]/90">
                <div className="text-xs font-mono-spec text-[#C5C2BA] mb-2">
                  {isAr ? 'جارٍ تحميل المجسم ثلاثي الأبعاد...' : 'Loading 3D Specimen...'} {loadProgress}%
                </div>
                <div className="h-1 w-48 bg-[#383B40]">
                  <div className="h-full bg-[#E85D24] transition-all" style={{ width: `${loadProgress}%` }} />
                </div>
              </div>
            )}

            {/* Engineering Dimension Callouts Overlay (zero React re-renders; positioned via refs) */}
            {!loading && showDimensions && !showPhotoCompare && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden" dir={isAr ? 'rtl' : 'ltr'}>
                <div
                  ref={lenBadgeRef}
                  className="absolute top-0 left-0 rounded-[2px] border border-[#E85D24] bg-[#1C1E22]/90 px-2 py-0.5 text-[11px] font-mono-spec text-[#F3F1EC] whitespace-nowrap"
                >
                  {isAr ? `الطول: ${dimensionsCm.length * 10} مم` : `L: ${dimensionsCm.length * 10} mm`}
                </div>
                <div
                  ref={widBadgeRef}
                  className="absolute top-0 left-0 rounded-[2px] border border-[#E85D24] bg-[#1C1E22]/90 px-2 py-0.5 text-[11px] font-mono-spec text-[#F3F1EC] whitespace-nowrap"
                >
                  {isAr ? `العرض: ${dimensionsCm.width * 10} مم` : `W: ${dimensionsCm.width * 10} mm`}
                </div>
                <div
                  ref={hgtBadgeRef}
                  className="absolute top-0 left-0 rounded-[2px] border border-[#CFCAC0] bg-[#1C1E22]/90 px-2 py-0.5 text-[11px] font-mono-spec text-[#F3F1EC] whitespace-nowrap"
                >
                  {isAr ? `الارتفاع: ${dimensionsCm.height * 10} مم` : `H: ${dimensionsCm.height * 10} mm`}
                </div>
              </div>
            )}

            {showPhotoCompare && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#FFFFFF] p-4">
                <img src={mainPhoto} alt={title} className="max-h-[82%] w-auto object-contain" />
                <div className="mt-2 rounded-[2px] bg-[#1C1E22] px-3 py-1 text-[11px] text-[#F3F1EC]">
                  {isAr ? 'الصورة الفوتوغرافية المرجعية الحقيقية من المصنع' : 'Real Studio Reference Photograph'}
                </div>
              </div>
            )}

            {/* Desktop Orbit Hint */}
            {!loading && !showPhotoCompare && (
              <div className="hidden lg:block pointer-events-none absolute bottom-2 end-3 rounded-[2px] bg-[#1C1E22]/80 px-2.5 py-1 text-[11px] text-[#C5C2BA]">
                {isAr ? 'اسحب للدوران ٣٦٠° · مرّر للتقريب' : 'Drag to orbit 360° · Scroll to zoom'}
              </div>
            )}

            {/* Mobile Touch Orbit Unlock Banner */}
            <button
              type="button"
              onClick={() => setTouchUnlocked(!touchUnlocked)}
              className="lg:hidden absolute bottom-2 start-2 z-10 inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[#63676F] bg-[#1C1E22]/90 px-3 text-[11px] text-[#F3F1EC]"
            >
              <Hand className="h-3.5 w-3.5 text-[#E85D24]" aria-hidden="true" />
              <span>
                {touchUnlocked
                  ? isAr ? 'قفل التمرير (3D نشط)' : '3D Orbit Active'
                  : isAr ? 'تفعيل تحريك 3D باللمس' : 'Unlock 3D Touch'}
              </span>
            </button>
          </>
        )}
      </div>

      {/* Bottom Controls Toolbar (all >= 44px touch targets + keyboard Zoom/Rotate) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#383B40] bg-[#2B2E33] px-3 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {hasExplodedCore && (
            <button
              type="button"
              onClick={() => setExploded(!exploded)}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border px-3 text-[11px] font-semibold cursor-pointer ${
                exploded
                  ? 'border-[#E85D24] bg-[#E85D24] text-[#1C1E22]'
                  : 'border-[#63676F] bg-[#383B40] text-[#F3F1EC]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isAr ? 'تفكيك العازل' : 'Explode Core'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setThermalMode(!thermalMode)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border px-3 text-[11px] font-semibold cursor-pointer ${
              thermalMode
                ? 'border-[#E85D24] bg-[#E85D24] text-[#1C1E22]'
                : 'border-[#63676F] bg-[#383B40] text-[#F3F1EC]'
            }`}
          >
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isAr ? 'التدرج الحراري' : 'Thermal Gradient'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowDimensions(!showDimensions)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border px-3 text-[11px] cursor-pointer ${
              showDimensions
                ? 'border-[#E85D24] bg-[#1C1E22] text-[#F27642]'
                : 'border-[#63676F] bg-[#383B40] text-[#F3F1EC]'
            }`}
          >
            <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isAr ? 'الأبعاد' : 'Dimensions'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPhotoCompare(!showPhotoCompare)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border px-3 text-[11px] cursor-pointer ${
              showPhotoCompare
                ? 'border-[#E85D24] bg-[#E85D24] text-[#1C1E22] font-bold'
                : 'border-[#63676F] bg-[#383B40] text-[#F3F1EC]'
            }`}
          >
            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isAr ? 'مقارنة بالصورة' : 'Photo Compare'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setLighting((l) => (l === 'studio' ? 'warehouse' : l === 'warehouse' ? 'daylight' : 'studio'))
            }
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[#63676F] bg-[#383B40] px-3 text-[11px] text-[#F3F1EC] cursor-pointer"
          >
            <Sun className="h-3.5 w-3.5 text-[#F27642]" aria-hidden="true" />
            <span>
              {lighting === 'studio'
                ? isAr ? 'إضاءة استوديو' : 'Studio'
                : lighting === 'warehouse'
                ? isAr ? 'مصنع' : 'Plant'
                : isAr ? 'نهار' : 'Daylight'}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => adjustZoom(0.82)}
            aria-label={isAr ? 'تقريب الكاميرا' : 'Zoom in'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[#63676F] bg-[#383B40] text-[#F3F1EC] cursor-pointer"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => adjustZoom(1.22)}
            aria-label={isAr ? 'إبعاد الكاميرا' : 'Zoom out'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[#63676F] bg-[#383B40] text-[#F3F1EC] cursor-pointer"
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={rotateBy90}
            aria-label={isAr ? 'تدوير 90 درجة' : 'Rotate 90 degrees'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[#63676F] bg-[#383B40] text-[#F3F1EC] cursor-pointer"
          >
            <RotateCw className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setAutoRotate(!autoRotate)}
            aria-label={isAr ? 'تشغيل/إيقاف الدوران التلقائي' : 'Toggle auto-rotate'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[#63676F] bg-[#383B40] text-[#F3F1EC] cursor-pointer"
          >
            {autoRotate ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={() => applyCameraPreset('iso')}
            aria-label={isAr ? 'إعادة ضبط الكاميرا' : 'Reset camera'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[#63676F] bg-[#383B40] text-[#F3F1EC] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setFullscreen(!fullscreen)}
            aria-label={isAr ? 'ملء الشاشة' : 'Toggle fullscreen'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[#63676F] bg-[#383B40] text-[#F3F1EC] cursor-pointer"
          >
            {fullscreen ? <Minimize2 className="h-4 w-4" aria-hidden="true" /> : <Maximize2 className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </div>
  );
}
