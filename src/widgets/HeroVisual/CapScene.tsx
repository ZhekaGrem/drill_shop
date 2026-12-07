// src/widgets/HeroVisual/CapScene.tsx
// Кепка «Радіо Цибуля» так само, як на tsybulia.radio.fm: те саме світло, камера трохи згори, старт передом на 3/4,
// нерівний «підвішений» оберт довкола центру кепки й інерція після драгу. Порт cap-3d.js з теки
// radio-zubylia/кепка/3d-для-іншого-сайту. Без <Bounds>: кадр рахує capCameraDistance, як на радіо, і рух не
// залежить від анімації дизайну сайту — кепка всюди крутиться однаково.
'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import type { RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Box3, MathUtils, PerspectiveCamera, Vector3 } from 'three';
import type { Group } from 'three';
import { DisposeRenderer } from './DisposeRenderer';
import { useSceneClone } from './useSceneClone';
import { useSceneReady } from './useSceneReady';
import { CAP_DRAG, CAP_PITCH, CAP_START_ANGLE, CAP_STILL, capCameraDistance, capIdlePose } from './capMotion';
import type { DragState } from './useDragRotation';

type Props = {
  onReady: () => void;
  modelUrl: string;
  /** Ref драг-обертання зі stage; сцена лише читає його покадрово */
  dragRef: RefObject<DragState | null>;
  paused?: boolean;
};

function Cap({ onReady, modelUrl, dragRef, paused = false }: Props) {
  const { scene } = useGLTF(modelUrl);
  // Матеріали вишивки (transparent, alphaTest, depthWrite) клон не чіпає: ззаду тонка каліграфія
  const prepared = useSceneClone(scene);
  const camera = useThree((state) => state.camera);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const turntable = useRef<Group>(null);
  const motion = useRef({ angle: CAP_START_ANGLE, momentum: 0, t: 0, dragging: false });

  // Модель стоїть початком координат у центрі нижнього краю околиша; крутимо її довкола центру габариту
  const { center, size } = useMemo(() => {
    const box = new Box3().setFromObject(prepared);
    return { center: box.getCenter(new Vector3()), size: box.getSize(new Vector3()) };
  }, [prepared]);

  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const distance = capCameraDistance(size, width / height, camera.fov);
    camera.position.set(0, Math.sin(CAP_PITCH) * distance, Math.cos(CAP_PITCH) * distance);
    // Камера R3F — three-обʼєкт, не React-стан: кадр змінюємо на місці, як і задумано в R3F
    // eslint-disable-next-line react-hooks/immutability
    camera.near = distance / 100;
    camera.far = distance * 100;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, size, width, height]);

  useSceneReady(true, onReady);

  useFrame((_, delta) => {
    const group = turntable.current;
    if (!group) return;
    const dt = Math.min(delta, 1 / 30);
    const state = motion.current;
    if (!paused) state.t += dt;
    const pose = paused ? CAP_STILL : capIdlePose(state.t, size.y);
    const drag = dragRef.current;
    if (drag?.active) {
      state.angle += drag.pendingAngle;
      // Shared input channel: consume drag exactly once, as the other 3D scenes do.
      drag.pendingAngle = 0;
      state.dragging = true;
    } else {
      if (state.dragging) {
        // Реліз: надлишок швидкості руки стає інерцією, що згасає в idle-оберт
        state.momentum =
          MathUtils.clamp(drag?.velocity ?? 0, -CAP_DRAG.maxOmega, CAP_DRAG.maxOmega) - pose.speed;
        state.dragging = false;
      }
      state.momentum = paused ? 0 : state.momentum * Math.exp(-CAP_DRAG.decay * dt);
      state.angle += (pose.speed + state.momentum) * dt;
    }
    group.rotation.set(pose.x, state.angle, pose.z);
    group.position.y = pose.bob;
  });

  return (
    <group ref={turntable}>
      <primitive object={prepared} position={[-center.x, -center.y, -center.z]} />
    </group>
  );
}

export default function CapScene(props: Props) {
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true }}
      camera={{ fov: 35 }}
      style={{ width: '100%', height: '100%' }}>
      <DisposeRenderer />
      {/* Світло радіо: без карти оточення, лише заливка й три джерела; тонування ACES і sRGB — дефолт R3F.
        Із яскравішим світлом джинс сіріє й пересвічується */}
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 6, 5]} intensity={2.4} />
      <directionalLight position={[-5, 2, -4]} intensity={1.2} />
      <directionalLight position={[0, -4, 3]} intensity={0.6} />
      <Suspense fallback={null}>
        <Cap {...props} />
      </Suspense>
    </Canvas>
  );
}
