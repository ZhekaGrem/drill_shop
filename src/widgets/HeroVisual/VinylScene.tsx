// src/widgets/HeroVisual/VinylScene.tsx
// Вініл «Дріл I–III»: диск радіусом 1 (лице — обкладинка, зворот — список треків із канвасу) і тонкий чорний
// обід. Платівка крутиться довкола осі й повільно перевертається; альбом міняється, коли вона стоїть ребром
// (vinylMotion.ts). Процедурна геометрія — без GLB і без винятків у .gitignore.
'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { CanvasTexture, DoubleSide, PerspectiveCamera, SRGBColorSpace } from 'three';
import type { Group, ShaderMaterial, Texture } from 'three';
import { DisposeRenderer } from './DisposeRenderer';
import { useSceneReady } from './useSceneReady';
import { VINYL_STILL, vinylCameraDistance, vinylPoseAt } from './vinylMotion';
import { drawTrackList, type VinylAlbum } from './vinylTextures';

type Props = {
  onReady: () => void;
  albums: VinylAlbum[];
  paused?: boolean;
};

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Лице — обкладинка, зворот — треки (uv дзеркалимо, бо дивимось ззаду, і прокручуємо назад на кут обертання,
// щоб список лишався вертикальним і читався, поки платівка крутиться); шпиндельний отвір прозорий;
// тонкі концентричні доріжки поза центром і затемнення до обода роблять картинку платівкою, а не кружечком
const FRAGMENT = /* glsl */ `
  uniform sampler2D uFront;
  uniform sampler2D uBack;
  uniform float uSpin;
  varying vec2 vUv;
  void main() {
    vec2 centered = vUv - 0.5;
    float r = length(centered) * 2.0;
    if (r < 0.045) discard;
    vec2 uv = vUv;
    if (!gl_FrontFacing) {
      vec2 mirrored = vec2(-centered.x, centered.y);
      float s = sin(uSpin);
      float c = cos(uSpin);
      // дзеркало міняє напрям обертання, тож назад крутимо на -uSpin
      uv = vec2(c * mirrored.x + s * mirrored.y, -s * mirrored.x + c * mirrored.y) + 0.5;
    }
    vec3 color = (gl_FrontFacing ? texture2D(uFront, uv) : texture2D(uBack, uv)).rgb;
    float grooves = 0.5 + 0.5 * sin(r * 520.0);
    float grooveMix = smoothstep(0.3, 0.42, r) * 0.12;
    color *= 1.0 - grooveMix + grooveMix * grooves;
    color *= 1.0 - smoothstep(0.955, 1.0, r) * 0.45;
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function Vinyl({ onReady, albums, paused = false }: Props) {
  const gl = useThree((state) => state.gl);
  const camera = useThree((state) => state.camera);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const group = useRef<Group>(null);
  const material = useRef<ShaderMaterial>(null);
  const motion = useRef({ t: 0 });

  const covers = useTexture(
    albums.map((album) => album.cover),
    (loaded) => {
      for (const texture of Array.isArray(loaded) ? loaded : [loaded]) {
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      }
    }
  ) as Texture[];

  // Треки малюємо один раз на альбом; текстури чистимо, коли сцена йде з екрана
  const backs = useMemo(
    () =>
      albums.map((album) => {
        const canvas = document.createElement('canvas');
        drawTrackList(canvas, album);
        const texture = new CanvasTexture(canvas);
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
        return texture;
      }),
    [albums, gl]
  );
  useEffect(() => () => backs.forEach((texture) => texture.dispose()), [backs]);

  const uniforms = useMemo(
    () => ({ uFront: { value: covers[0] }, uBack: { value: backs[0] }, uSpin: { value: 0 } }),
    [covers, backs]
  );

  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const distance = vinylCameraDistance(width / height, camera.fov);
    // Камера R3F — three-обʼєкт, не React-стан: кадр змінюємо на місці, як і задумано в R3F
    // eslint-disable-next-line react-hooks/immutability
    camera.near = distance / 100;
    camera.far = distance * 100;
    camera.position.set(0, distance * 0.12, distance);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, width, height]);

  useSceneReady(true, onReady);

  useFrame((_, delta) => {
    const disc = group.current;
    const surface = material.current;
    if (!disc || !surface) return;
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
    const dt = paused ? 0 : Math.min(delta, 1 / 30);
    motion.current.t += dt;
    const pose = paused ? VINYL_STILL : vinylPoseAt(motion.current.t, albums.length);
    // Euler XYZ: спочатку оберт довкола власної осі (z), тоді переворот (y), тоді нахил (x)
    disc.rotation.set(pose.tilt, pose.flip, pose.spin);
    disc.position.y = pose.bob;
    surface.uniforms.uFront.value = covers[pose.album];
    surface.uniforms.uBack.value = backs[pose.album];
    surface.uniforms.uSpin.value = pose.spin;
  });

  return (
    <group ref={group}>
      <mesh>
        <circleGeometry args={[1, 128]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={VERTEX}
          fragmentShader={FRAGMENT}
          side={DoubleSide}
          toneMapped={false}
        />
      </mesh>
      {/* Обід: відкритий циліндр, вісь — нормаль диска */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1, 1, 0.035, 128, 1, true]} />
        <meshStandardMaterial color="#111111" roughness={0.45} metalness={0.15} side={DoubleSide} />
      </mesh>
    </group>
  );
}

export default function VinylScene(props: Props) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov: 35, position: [0, 0, 6] }}
      style={{ width: '100%', height: '100%' }}>
      <DisposeRenderer />
      <ambientLight intensity={0.8} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      <Suspense fallback={null}>
        <Vinyl {...props} />
      </Suspense>
    </Canvas>
  );
}
