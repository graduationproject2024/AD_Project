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
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  createPhotoDerivedMaterial,
  createThreeStage,
  getSharedDracoLoader,
  type ConcreteMaterialKey,
  type InsulationCoreKey,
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
    keyLight.color.set('#FFFDF8');
    keyLight.intensity = 2.05;
    fillLight.color.set('#DCE6F0');
    fillLight.intensity = 0.85;
    rimLight.color.set('#FFFFFF');
    rimLight.intensity = 0.32;
  } else if (preset === 'warehouse') {
    keyLight.color.set('#EEF4FF');
    keyLight.intensity = 1.85;
    fillLight.color.set('#CBD5E1');
    fillLight.intensity = 0.95;
    rimLight.color.set('#F3F4F6');
    rimLight.intensity = 0.28;
  } else {
    keyLight.color.set('#FFF9EE');
    keyLight.intensity = 2.28;
    fillLight.color.set('#CFE2F4');
    fillLight.intensity = 0.92;
    rimLight.color.set('#FFFFFF');
    rimLight.intensity = 0.24;
  }
}

interface Product3DViewerProps {
  glbUrl: string;
  concreteMaterial: ConcreteMaterialKey;
  insulationCore: InsulationCoreKey;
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
  const [inspectionOpen, setInspectionOpen] = useState(false);
  const [showDimensions, setShowDimensions] = useState(false); // Off by default per IKEA studio spec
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
    showDims: false,
    dimsDirty: false,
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
    sceneRefs.current.dimsDirty = showDimensions;
  }, [showDimensions, showPhotoCompare, loading]);

  // Escape closes fullscreen cleanly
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
    const targetY = hHalf * 0.52;
    if (preset === 'iso') {
      r.targetCamPos = new THREE.Vector3(0.49 * s, 0.38 * s, 0.52 * s);
      r.targetLookAt = new THREE.Vector3(0, targetY, 0);
    } else if (preset === 'front') {
      r.targetCamPos = new THREE.Vector3(0.0, targetY + 0.04, 0.62 * s);
      r.targetLookAt = new THREE.Vector3(0, targetY, 0);
    } else if (preset === 'top') {
      r.targetCamPos = new THREE.Vector3(0.0, 0.66 * s, 0.09);
      r.targetLookAt = new THREE.Vector3(0, targetY, 0);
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

  // Main Three.js WebGL studio scene setup & deterministic disposal
  useEffect(() => {
    if (!inView || !canvasHostRef.current) return;
    setCameraPreset('iso');
    setExploded(false);
    sceneRefs.current.targetCamPos = null;
    sceneRefs.current.targetLookAt = null;
    sceneRefs.current.explodeProgress = 0;
    sceneRefs.current.explodeTarget = 0;

    const host = canvasHostRef.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) setAutoRotate(false);

    const w = host.clientWidth || 640;
    const h = host.clientHeight || 480;
    const calcAspectScale = (cw: number, ch: number) => {
      const ratio = cw / Math.max(1, ch);
      return cw < 540 || ratio < 1.15
        ? Math.min(1.56, Math.max(1.12, 1.24 / Math.max(ratio, 0.72)))
        : 1.0;
    };
    const aspectScale = calcAspectScale(w, h);
    sceneRefs.current.aspectScale = aspectScale;

    let stage: ReturnType<typeof createThreeStage>;
    try {
      stage = createThreeStage(host, w, h, {
        showCompareGrid: false,
        gridSize: 1.6,
        envIntensity: 0.44,
      });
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
    const targetY = hMid * 0.52;
    camera.position.set(0.49 * aspectScale, 0.38 * aspectScale, 0.52 * aspectScale);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, targetY, 0);
    controls.enableDamping = !reducedMotion;
    controls.dampingFactor = 0.06;
    controls.minDistance = 0.22;
    controls.maxDistance = 1.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.autoRotate = !reducedMotion && sceneRefs.current.autoRotate;
    controls.autoRotateSpeed = 0.8;
    controls.addEventListener('start', () => {
      sceneRefs.current.targetCamPos = null;
      sceneRefs.current.targetLookAt = null;
      sceneRefs.current.dimsDirty = true;
      setAutoRotate(false);
    });
    controls.addEventListener('change', () => {
      sceneRefs.current.dimsDirty = true;
    });

    // Clean calibrated daylight studio softbox lighting (zero orange color cast)
    const keyLight = new THREE.DirectionalLight('#FFFDF8', 2.05);
    keyLight.position.set(1.2, 1.85, 1.15);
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

    const fillLight = new THREE.DirectionalLight('#DCE6F0', 0.85);
    fillLight.position.set(-1.3, 1.0, -0.8);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#FFFFFF', 0.32);
    rimLight.position.set(0.1, 0.7, -1.5);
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
    setLoadProgress(25);
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(getSharedDracoLoader());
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
        sceneRefs.current.dimsDirty = sceneRefs.current.showDims;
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
      const nh = host.clientHeight || 480;
      sceneRefs.current.aspectScale = calcAspectScale(nw, nh);
      camera.aspect = nw / Math.max(1, nh);
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh, false);
      sceneRefs.current.dimsDirty = true;
    });
    ro.observe(host);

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
      const y = THREE.MathUtils.clamp(((-tmpVec.y + 1) / 2) * ch, 28, ch - 72);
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
      keyLight.shadow?.map?.dispose();
      keyLight.dispose();
      fillLight.dispose();
      rimLight.dispose();
      sceneRefs.current.concreteNodes = [];
      sceneRefs.current.coreNodes = [];
      sceneRefs.current.loadedGroup = null;
      stage.disposeStage();
    };
  }, [
    inView,
    glbUrl,
    concreteMaterial,
    insulationCore,
    isSandwich,
    dimensionsCm.height,
    dimensionsCm.length,
    dimensionsCm.width,
  ]);

  return (
    <div
      ref={containerRef}
      className={`relative border border-[#CFCAC0] bg-[#FFFFFF] text-[#1C1E22] select-none overflow-hidden ${
        fullscreen ? 'fixed inset-0 z-[120] border-0' : 'w-full'
      }`}
    >
      {/* Clean IKEA Studio Stage */}
      <div
        role="region"
        aria-label={`${title} (${sku}, ${dimensionsCm.width}x${dimensionsCm.height}x${dimensionsCm.length} cm)`}
        className={`relative w-full bg-[radial-gradient(circle_at_center,#F6F4EF_0%,#EAE6DD_88%)] ${
          fullscreen
            ? 'h-screen'
            : compact
            ? 'h-[340px] sm:h-[400px]'
            : 'h-[clamp(360px,54svh,460px)] lg:h-[560px]'
        }`}
      >
        {/* Flex-Wrapped Top Studio HUD Bar (zero overlap down to 320px) */}
        <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-col items-start gap-2">
            <div className="rounded-full border border-[#CFCAC0]/80 bg-[#FFFFFF]/90 px-2.5 sm:px-3 py-1 text-[11px] font-mono-spec text-[#1C1E22] backdrop-blur-sm">
              <span dir="ltr" className="inline-flex items-center gap-1.5 sm:gap-2">
                <span className="font-bold">{sku}</span>
                <span className="text-[#52565E]">
                  {dimensionsCm.width}×{dimensionsCm.height}×{dimensionsCm.length} cm
                </span>
              </span>
            </div>

            {!webglError && (
              <button
                type="button"
                onClick={() => setTouchUnlocked((t) => !t)}
                className="pointer-events-auto lg:hidden inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#CFCAC0] bg-[#FFFFFF]/92 px-3 text-[11px] font-semibold text-[#1C1E22] shadow-xs"
              >
                <Hand className="h-3.5 w-3.5 text-[#A8360E]" aria-hidden="true" />
                <span>
                  {touchUnlocked
                    ? isAr ? 'قفل التمرير (3D)' : '3D Orbit On'
                    : isAr ? 'تحريك 3D' : '3D Touch'}
                </span>
              </button>
            )}
          </div>

          {/* Collapsible Engineering Inspection Drawer (top-end, closed by default) */}
          <div className="pointer-events-auto flex flex-col items-end gap-2">
            <button
              type="button"
              onClick={() => setInspectionOpen((o) => !o)}
              aria-expanded={inspectionOpen}
              aria-label={isAr ? 'أدوات الفحص الهندسي' : 'Inspection Tools'}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#CFCAC0] bg-[#FFFFFF]/92 px-3 sm:px-3.5 text-xs font-semibold text-[#1C1E22] shadow-xs backdrop-blur-sm hover:border-[#1C1E22] cursor-pointer"
            >
              {inspectionOpen ? (
                <X className="h-3.5 w-3.5 text-[#A8360E]" aria-hidden="true" />
              ) : (
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#52565E]" aria-hidden="true" />
              )}
              <span className="sm:hidden">{isAr ? 'الفحص الهندسي' : 'Inspect'}</span>
              <span className="hidden sm:inline">{isAr ? 'أدوات الفحص الهندسي' : 'Inspection Tools'}</span>
            </button>

          {inspectionOpen && (
            <div className="w-[min(290px,calc(100vw-2rem))] rounded-xl border border-[#CFCAC0] bg-[#FFFFFF]/96 p-3.5 shadow-md backdrop-blur-md space-y-3 text-xs">
              <div>
                <div className="mb-1.5 text-[11px] font-bold text-[#52565E]">
                  {isAr ? 'زوايا الكاميرا' : 'Camera Angles'}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['iso', 'front', 'top', 'macro'] as CameraPreset[]).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => applyCameraPreset(preset)}
                      className={`min-h-[40px] rounded-md px-2.5 text-[11px] font-semibold cursor-pointer border ${
                        cameraPreset === preset
                          ? 'border-[#1C1E22] bg-[#1C1E22] text-[#F3F1EC]'
                          : 'border-[#CFCAC0] bg-[#F6F4EF] text-[#1C1E22] hover:border-[#52565E]'
                      }`}
                    >
                      {preset === 'iso'
                        ? isAr ? 'منظور 3D' : '3D Iso'
                        : preset === 'front'
                        ? isAr ? 'واجهة' : 'Front'
                        : preset === 'top'
                        ? isAr ? 'الفتحات' : 'Top Voids'
                        : isAr ? 'فحص الخامة' : 'Macro Surface'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-[11px] font-bold text-[#52565E]">
                  {isAr ? 'الإضاءة والمعاينة' : 'Lighting & Overlay'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setLighting((l) => (l === 'studio' ? 'warehouse' : l === 'warehouse' ? 'daylight' : 'studio'))
                    }
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-md border border-[#CFCAC0] bg-[#F6F4EF] px-2.5 text-[11px] font-medium text-[#1C1E22] cursor-pointer"
                  >
                    <Sun className="h-3.5 w-3.5 text-[#A8360E]" aria-hidden="true" />
                    <span>
                      {lighting === 'studio'
                        ? isAr ? 'استوديو' : 'Studio'
                        : lighting === 'warehouse'
                        ? isAr ? 'مصنع' : 'Plant'
                        : isAr ? 'نهار' : 'Daylight'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowDimensions((d) => !d)}
                    className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-md border px-2.5 text-[11px] font-medium cursor-pointer ${
                      showDimensions
                        ? 'border-[#1C1E22] bg-[#1C1E22] text-[#F3F1EC]'
                        : 'border-[#CFCAC0] bg-[#F6F4EF] text-[#1C1E22]'
                    }`}
                  >
                    <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isAr ? 'الأبعاد' : 'Dimensions'}</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowPhotoCompare((p) => !p)}
                className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border px-3 text-xs font-bold cursor-pointer ${
                  showPhotoCompare
                    ? 'border-[#1C1E22] bg-[#E85D24] text-[#1C1E22]'
                    : 'border-[#CFCAC0] bg-[#F6F4EF] text-[#1C1E22] hover:border-[#1C1E22]'
                }`}
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isAr ? 'مقارنة بالصورة الفوتوغرافية' : 'Studio Photo Compare'}</span>
              </button>
            </div>
            )}
          </div>
        </div>

        {webglError ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center bg-[#F6F4EF] text-[#1C1E22]">
            <img src={mainPhoto} alt={title} className="max-h-64 object-contain mb-3" />
            <div className="rounded-md border border-[#CFCAC0] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#52565E]">
              {isAr
                ? 'تم تفعيل العرض الفوتوغرافي الهندسي البديل (WebGL غير متاح على هذا المتصفح).'
                : '3D WebGL paused — displaying studio photographic plate.'}
            </div>
          </div>
        ) : (
          <>
            <div
              ref={canvasHostRef}
              role="img"
              aria-label={`${title} (${sku}, ${dimensionsCm.width}x${dimensionsCm.height}x${dimensionsCm.length} cm)`}
              className={`h-full w-full ${touchUnlocked ? 'touch-none' : 'touch-pan-y lg:touch-none'}`}
            />

            {loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#F6F4EF]/85 backdrop-blur-xs">
                <div className="text-xs font-medium text-[#52565E] mb-2">
                  {isAr ? 'جارٍ تحميل المجسم ثلاثي الأبعاد...' : 'Loading 3D Specimen...'} {loadProgress}%
                </div>
                <div className="h-1 w-48 overflow-hidden rounded-full bg-[#DDD8CE]">
                  <div className="h-full bg-[#1C1E22] transition-all" style={{ width: `${loadProgress}%` }} />
                </div>
              </div>
            )}

            {/* Engineering Dimension Callouts (shown only when user enables Dimensions in Inspection Tools) */}
            {!loading && showDimensions && !showPhotoCompare && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden" dir={isAr ? 'rtl' : 'ltr'}>
                <div
                  ref={lenBadgeRef}
                  className="absolute top-0 left-0 rounded-full border border-[#CFCAC0] bg-[#FFFFFF]/92 px-2.5 py-0.5 text-[11px] font-mono-spec font-semibold text-[#1C1E22] shadow-xs whitespace-nowrap"
                >
                  {isAr ? `الطول: ${dimensionsCm.length * 10} مم` : `L: ${dimensionsCm.length * 10} mm`}
                </div>
                <div
                  ref={widBadgeRef}
                  className="absolute top-0 left-0 rounded-full border border-[#CFCAC0] bg-[#FFFFFF]/92 px-2.5 py-0.5 text-[11px] font-mono-spec font-semibold text-[#1C1E22] shadow-xs whitespace-nowrap"
                >
                  {isAr ? `العرض: ${dimensionsCm.width * 10} مم` : `W: ${dimensionsCm.width * 10} mm`}
                </div>
                <div
                  ref={hgtBadgeRef}
                  className="absolute top-0 left-0 rounded-full border border-[#CFCAC0] bg-[#FFFFFF]/92 px-2.5 py-0.5 text-[11px] font-mono-spec font-semibold text-[#1C1E22] shadow-xs whitespace-nowrap"
                >
                  {isAr ? `الارتفاع: ${dimensionsCm.height * 10} مم` : `H: ${dimensionsCm.height * 10} mm`}
                </div>
              </div>
            )}

            {showPhotoCompare && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#FFFFFF] p-6">
                <img src={mainPhoto} alt={title} className="max-h-[78%] w-auto object-contain" />
                <div className="mt-3 rounded-full border border-[#CFCAC0] bg-[#F6F4EF] px-3.5 py-1 text-xs font-medium text-[#1C1E22]">
                  {isAr ? 'الصورة الفوتوغرافية الحقيقية من المصنع' : 'Actual Studio Reference Photograph'}
                </div>
              </div>
            )}

            {/* Minimal Bottom Studio Frosted Pill Dock (IKEA Reference) */}
            <div className="pointer-events-none absolute inset-x-3 bottom-3.5 z-20 flex flex-wrap items-center justify-center gap-2">
              <div className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-[#CFCAC0] bg-[#FFFFFF]/92 px-2 py-1 shadow-sm backdrop-blur-md">
                {hasExplodedCore && (
                  <button
                    type="button"
                    onClick={() => setExploded((e) => !e)}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-xs font-bold cursor-pointer transition-colors ${
                      exploded
                        ? 'bg-[#E85D24] text-[#1C1E22]'
                        : 'bg-[#F6F4EF] text-[#1C1E22] hover:bg-[#EAE6DD]'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isAr ? 'تفكيك العازل' : 'Explode Core'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setAutoRotate((a) => !a)}
                  aria-label={isAr ? 'تشغيل أو إيقاف الدوران التلقائي' : 'Toggle auto-rotate'}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#1C1E22] hover:bg-[#F6F4EF] cursor-pointer"
                >
                  {autoRotate ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  onClick={() => adjustZoom(0.82)}
                  aria-label={isAr ? 'تقريب الكاميرا' : 'Zoom in'}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#1C1E22] hover:bg-[#F6F4EF] cursor-pointer"
                >
                  <ZoomIn className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => adjustZoom(1.22)}
                  aria-label={isAr ? 'إبعاد الكاميرا' : 'Zoom out'}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#1C1E22] hover:bg-[#F6F4EF] cursor-pointer"
                >
                  <ZoomOut className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={rotateBy90}
                  aria-label={isAr ? 'تدوير 90 درجة' : 'Rotate 90 degrees'}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#1C1E22] hover:bg-[#F6F4EF] cursor-pointer"
                >
                  <RotateCw className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => applyCameraPreset('iso')}
                  aria-label={isAr ? 'إعادة ضبط الكاميرا' : 'Reset camera'}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#1C1E22] hover:bg-[#F6F4EF] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setFullscreen((f) => !f)}
                  aria-label={isAr ? 'ملء الشاشة' : 'Toggle fullscreen'}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#1C1E22] hover:bg-[#F6F4EF] cursor-pointer"
                >
                  {fullscreen ? <Minimize2 className="h-4 w-4" aria-hidden="true" /> : <Maximize2 className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
