// src/widgets/HeroVisual/ChristmasScene.tsx
// Різдвяна ялинка для блоку «Ми зачинені» на головній (святковий режим, власник 2026-12-24): три яруси-конуси,
// стовбур, золота зірка й червоні кульки — процедурна геометрія, без GLB. Повільно крутиться й погойдується.
'use client';

import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ExtrudeGeometry, Shape } from 'three';
import type { Group } from 'three';
import { DisposeRenderer } from './DisposeRenderer';
import { useSceneReady } from './useSceneReady';

type Props = { onReady: () => void; paused?: boolean };

/** Яруси: радіус, висота, центр по y */
const TIERS: [number, number, number][] = [
  [1.15, 1.25, -0.35],
  [0.9, 1.05, 0.35],
  [0.6, 0.85, 0.95],
];

/** Кульки на ярусах: кут, висота, відступ від осі */
const BAUBLES: [number, number, number][] = [
  [0.2, -0.75, 0.98],
  [1.9, -0.7, 1.0],
  [3.6, -0.78, 0.96],
  [5.1, -0.72, 0.99],
  [1.0, -0.05, 0.75],
  [2.7, 0.0, 0.73],
  [4.4, -0.06, 0.76],
  [0.5, 0.62, 0.48],
  [2.6, 0.66, 0.46],
  [4.6, 0.6, 0.5],
];

const starGeometry = () => {
  const shape = new Shape();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? 0.26 : 0.11;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  shape.closePath();
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelSize: 0.015,
    bevelThickness: 0.015,
    bevelSegments: 2,
  });
  geometry.center();
  return geometry;
};

function Tree({ onReady, paused = false }: Props) {
  const group = useRef<Group>(null);
  const t = useRef(0);
  const star = useMemo(() => starGeometry(), []);

  useSceneReady(true, onReady);

  useFrame((_, delta) => {
    const tree = group.current;
    if (!tree) return;
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
    const dt = paused ? 0 : Math.min(delta, 1 / 30);
    t.current += dt;
    tree.rotation.y = t.current * 0.45;
    tree.position.y = Math.sin(t.current * 1.2) * 0.05;
  });

  return (
    <group ref={group} position={[0, -0.15, 0]}>
      {TIERS.map(([radius, height, y]) => (
        <mesh key={y} position={[0, y, 0]}>
          <coneGeometry args={[radius, height, 48, 1]} />
          <meshStandardMaterial color="#1f5a3a" roughness={0.75} metalness={0.05} />
        </mesh>
      ))}
      <mesh position={[0, -1.15, 0]}>
        <cylinderGeometry args={[0.16, 0.2, 0.4, 24]} />
        <meshStandardMaterial color="#5b3a24" roughness={0.9} />
      </mesh>
      {BAUBLES.map(([angle, y, r]) => (
        <mesh key={`${angle}:${y}`} position={[Math.cos(angle) * r, y, Math.sin(angle) * r]}>
          <sphereGeometry args={[0.085, 24, 16]} />
          <meshStandardMaterial color="#d9283c" roughness={0.25} metalness={0.45} />
        </mesh>
      ))}
      <mesh geometry={star} position={[0, 1.5, 0]}>
        <meshStandardMaterial
          color="#f2c14e"
          emissive="#f2a81d"
          emissiveIntensity={0.45}
          roughness={0.3}
          metalness={0.6}
        />
      </mesh>
    </group>
  );
}

export default function ChristmasScene(props: Props) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov: 35, position: [0, 0.35, 7.2] }}
      style={{ width: '100%', height: '100%' }}>
      <DisposeRenderer />
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 5, 6]} intensity={1.7} />
      <directionalLight position={[-4, 2, -3]} intensity={0.5} />
      <Tree {...props} />
    </Canvas>
  );
}
