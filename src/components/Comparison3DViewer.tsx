'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  createPhotoDerivedMaterial,
  createThreeStage,
  getSharedDracoLoader,
  type ConcreteMaterialKey,
  type InsulationCoreKey,
} from '@/lib/pbr-materials';

export interface CompareSpecimen {
  sku: string;
  glbUrl: string;
  concreteMaterial: ConcreteMaterialKey;
  insulationCore: InsulationCoreKey;
  label: string;
}

export function Comparison3DViewer({ items, locale }: { items: CompareSpecimen[]; locale: 'ar' | 'en' }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const isAr = locale === 'ar';
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || items.length === 0) return;

    const w = host.clientWidth || 720;
    const h = host.clientHeight || 400;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let stage: ReturnType<typeof createThreeStage>;
    try {
      stage = createThreeStage(host, w, h, {
        showCompareGrid: true,
        gridSize: 2.4,
        gridDivs: 12,
        envIntensity: 0.46,
      });
    } catch {
      setWebglError(true);
      return;
    }

    const { renderer, scene, camera } = stage;
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const spacing = 0.54;
    const halfSpan = ((items.length - 1) * spacing) * 0.5 + 0.25;
    const computeCamZ = (cw: number, ch: number) => {
      const aspect = Math.max(0.65, cw / Math.max(1, ch));
      const vFovRad = THREE.MathUtils.degToRad(camera.fov);
      const hFovHalf = Math.atan(Math.tan(vFovRad * 0.5) * aspect);
      return Math.max(0.85, (halfSpan / Math.max(0.18, Math.tan(hFovHalf))) * 1.12);
    };

    const camZ = computeCamZ(w, h);
    camera.position.set(0, 0.36 + camZ * 0.22, camZ);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.1, 0);
    controls.enableDamping = !reducedMotion;
    controls.maxPolarAngle = Math.PI * 0.49;

    const key = new THREE.DirectionalLight('#FFFDF8', 2.05);
    key.position.set(1.5, 2.2, 1.5);
    key.castShadow = true;
    scene.add(key);
    const fill = new THREE.DirectionalLight('#DCE6F0', 0.85);
    fill.position.set(-1.5, 1.1, -0.8);
    scene.add(fill);
    const rim = new THREE.DirectionalLight('#FFFFFF', 0.32);
    rim.position.set(0.0, 0.8, -1.5);
    scene.add(rim);

    let disposed = false;
    const loader = new GLTFLoader();
    loader.setDRACOLoader(getSharedDracoLoader());
    const loadedRoots: THREE.Group[] = [];
    const mats: THREE.Material[] = [];

    const startX = -((items.length - 1) * spacing) / 2;

    items.forEach((item, idx) => {
      loader.load(item.glbUrl, (gltf) => {
        if (disposed) {
          gltf.scene.traverse((o) => {
            if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).geometry.dispose();
          });
          return;
        }
        const g = gltf.scene;
        g.position.set(startX + idx * spacing, 0, 0);
        const cMat = createPhotoDerivedMaterial(item.concreteMaterial);
        mats.push(cMat);
        let fMat: THREE.MeshStandardMaterial | null = null;
        if (item.insulationCore !== 'none') {
          fMat = createPhotoDerivedMaterial(item.insulationCore);
          mats.push(fMat);
        }
        g.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.castShadow = true;
            m.receiveShadow = true;
            if (m.geometry.attributes.uv && !m.geometry.attributes.uv1) {
              m.geometry.setAttribute('uv1', m.geometry.attributes.uv);
            }
            m.material = m.name === 'InsulationCore' && fMat ? fMat : cMat;
          }
        });
        scene.add(g);
        loadedRoots.push(g);
      });
    });

    const ro = new ResizeObserver(() => {
      const nw = host.clientWidth || 720;
      const nh = host.clientHeight || 400;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      const nextZ = computeCamZ(nw, nh);
      camera.position.setLength(Math.max(nextZ, camera.position.length()));
      renderer.setSize(nw, nh, false);
    });
    ro.observe(host);

    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      controls.update();
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      loadedRoots.forEach((g) =>
        g.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).geometry.dispose();
        })
      );
      mats.forEach((m) => m.dispose());
      key.shadow?.map?.dispose();
      key.dispose();
      fill.dispose();
      rim.dispose();
      stage.disposeStage();
    };
  }, [items]);

  return (
    <div className="overflow-hidden border border-[#CFCAC0] bg-[#FFFFFF]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#CFCAC0] bg-[#F6F4EF] px-4 py-2.5 text-xs text-[#52565E]">
        <span className="font-medium text-[#1C1E22]">
          {isAr
            ? 'مقارنة المقياس الفيزيائي الحقيقي (كل مربع مرجعي = 20 سم × 20 سم)'
            : 'True Proportional Physical Scale Comparison (Reference square = 20 cm × 20 cm)'}
        </span>
        <span className="font-mono-spec font-semibold text-[#A8360E]" dir={isAr ? 'rtl' : 'ltr'}>
          {isAr ? 'مقياس 1:1 حقيقي' : '1:1 SCALE'}
        </span>
      </div>
      {webglError ? (
        <div className="flex h-[320px] items-center justify-center bg-[#F6F4EF] p-6 text-center text-xs text-[#52565E]">
          {isAr
            ? 'تعذر تفعيل العرض ثلاثي الأبعاد للمقارنة — يرجى مراجعة جدول المواصفات المفصل أدناه.'
            : '3D WebGL comparison paused — inspect full technical specification matrix below.'}
        </div>
      ) : (
        <div
          ref={hostRef}
          role="img"
          aria-label={isAr ? 'مقارنة ثلاثية الأبعاد للمقاسات' : '1:1 scale 3D comparison viewport'}
          className="h-[340px] sm:h-[420px] w-full bg-[radial-gradient(circle_at_center,#F6F4EF_0%,#EAE6DD_88%)]"
        />
      )}
    </div>
  );
}
