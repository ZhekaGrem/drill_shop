// src/widgets/HeroVisual/SaleLogoScene.tsx
// Знак «Проклятий ***» у 3D для блоку розпродажу на головній (власник 2026-12-24): обведений контур
// (saleLogoPath.ts) видавлено з фаскою, червоний, як на логотипі. Крутиться довкола вертикалі й погойдується.
'use client';

import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Box3, DoubleSide, ExtrudeGeometry, Vector3 } from 'three';
import type { Group } from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { DisposeRenderer } from './DisposeRenderer';
import { useSceneReady } from './useSceneReady';
import { SALE_LOGO_PATH } from './saleLogoPath';

type Props = { onReady: () => void; paused?: boolean };

/** Висота знака в одиницях сцени */
const HEIGHT = 2.7;

const buildLogo = () => {
  const data = new SVGLoader().parse(
    `<svg xmlns="http://www.w3.org/2000/svg"><path d="${SALE_LOGO_PATH}"/></svg>`
  );
  const shapes = data.paths.flatMap((path) => SVGLoader.createShapes(path));
  // Контур potrace — y догори, 10 одиниць на піксель картинки 1080²: глибину й фаску задаємо в тих самих одиницях
  const geometry = new ExtrudeGeometry(shapes, {
    depth: 900,
    bevelEnabled: true,
    bevelThickness: 140,
    bevelSize: 90,
    bevelSegments: 4,
    curveSegments: 10,
  });
  geometry.computeBoundingBox();
  const box = geometry.boundingBox ?? new Box3();
  const size = box.getSize(new Vector3());
  const center = box.getCenter(new Vector3());
  geometry.translate(-center.x, -center.y, -center.z);
  const scale = HEIGHT / size.y;
  geometry.scale(scale, scale, scale);
  geometry.computeVertexNormals();
  return geometry;
};

function Logo({ onReady, paused = false }: Props) {
  const group = useRef<Group>(null);
  const t = useRef(0);
  const geometry = useMemo(() => buildLogo(), []);

  useSceneReady(true, onReady);

  useFrame((_, delta) => {
    const logo = group.current;
    if (!logo) return;
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
    const dt = paused ? 0 : Math.min(delta, 1 / 30);
    t.current += dt;
    logo.rotation.y = t.current * 0.7;
    logo.rotation.x = Math.sin(t.current * 0.8) * 0.08;
    logo.position.y = Math.sin(t.current * 1.2) * 0.05;
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry}>
        <meshStandardMaterial color="#d22b37" roughness={0.42} metalness={0.25} side={DoubleSide} />
      </mesh>
    </group>
  );
}

export default function SaleLogoScene(props: Props) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov: 35, position: [0, 0, 7] }}
      style={{ width: '100%', height: '100%' }}>
      <DisposeRenderer />
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 5, 6]} intensity={1.8} />
      <directionalLight position={[-4, 1, -4]} intensity={0.8} color="#ffd9dd" />
      <Logo {...props} />
    </Canvas>
  );
}
