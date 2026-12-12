'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useA11yEnabled } from '@/lib/useA11y';

function CameraFit() {
  const { camera, size } = useThree();
  useEffect(() => {
    if (!(camera instanceof THREE.OrthographicCamera)) return;
    const aspect = size.width / size.height;
    const halfHeight = Math.max(1.4, 4.1 / aspect);
    const halfWidth = halfHeight * aspect;
    camera.left = -halfWidth;
    camera.right = halfWidth;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
  }, [camera, size.height, size.width]);
  return null;
}

function RendererSettings() {
  const renderer = useThree((state) => state.gl);
  useEffect(() => {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
  }, [renderer]);
  return null;
}

function ModelBody({ name, position, speed, isSun = false }: {
  name: 'sun' | 'earth' | 'moon';
  position: [number, number, number];
  speed: number;
  isSun?: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
  const { scene } = useGLTF(`${basePath}/models/${name}.glb`, `${basePath}/draco/`);
  useFrame((_, delta) => { if (group.current) group.current.rotation.y += delta * speed; });
  const fittedModel = useMemo(() => {
    const model = scene.clone(true);
    const bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const scale = 2.16 / Math.max(size.x, size.y, size.z);
    let sunMap: THREE.Texture | null = null;

    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const isMaterialArray = Array.isArray(object.material);
      const materials: THREE.Material[] = isMaterialArray ? object.material : [object.material];
      if (isSun) {
        const source = materials[0];
        if (source instanceof THREE.MeshStandardMaterial) sunMap = source.map;
        return;
      }
      const fittedMaterials = materials.map((material) => {
        if (material instanceof THREE.MeshStandardMaterial) {
          material.roughness = 0.7;
          material.metalness = 0;
        }
        return material;
      });
      object.material = isMaterialArray ? fittedMaterials : fittedMaterials[0];
    });

    return { model, scale, sunMap, offset: center.negate().toArray() as [number, number, number] };
  }, [isSun, scene]);

  if (isSun) {
    return <group ref={group} position={position}>
      {/* The brightness must be added to the textured disk itself. A light
          cannot brighten MeshBasicMaterial, and a color multiplier above 1
          mostly clips to white after sRGB conversion. */}
      <mesh>
        <sphereGeometry args={[1.08, 96, 64]} />
        <meshBasicMaterial
          map={fittedModel.sunMap}
          color="#ffffff"
          toneMapped={false}
          onBeforeCompile={(shader) => {
            // Multiplying RGB above 1 only clips the texture to white. This
            // curve lifts the dark/mid tones while keeping the hue and texture.
            shader.fragmentShader = shader.fragmentShader.replace(
              '#include <color_fragment>',
              '#include <color_fragment>\n          diffuseColor.rgb = 1.0 - pow(1.0 - diffuseColor.rgb, vec3(1.8));',
            );
          }}
          customProgramCacheKey={() => 'sun-luminance-boost-v1'}
        />
      </mesh>
      <mesh scale={1.002}>
        <sphereGeometry args={[1.08, 96, 64]} />
        <meshBasicMaterial
          map={fittedModel.sunMap}
          color="#fff4dd"
          transparent
          opacity={0.34}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>;
  }

  return <group ref={group} position={position}>
    <group scale={fittedModel.scale} position={fittedModel.offset}>
      <primitive object={fittedModel.model} />
    </group>
  </group>;
}

function PlanetRow({ body }: { body: 'all' | 'sun' | 'earth' | 'moon' }) {
  const bodies = body === 'all' ? ['sun', 'earth', 'moon'] as const : [body] as const;
  return <>
    <RendererSettings />
    <CameraFit />
    <ambientLight intensity={1.8} />
    <directionalLight position={[0, 0, 10]} intensity={1.5} />
    <pointLight position={[-2.7, 0, 8]} intensity={10} distance={0} decay={0} />
    <Suspense fallback={null}>
      {bodies.map((name) => <ModelBody
        key={name}
        name={name}
        position={body === 'all' ? name === 'sun' ? [-2.7, 0, 0] : name === 'moon' ? [2.7, 0, 0] : [0, 0, 0] : [0, 0, 0]}
        speed={name === 'sun' ? 0.055 : name === 'earth' ? 0.11 : 0.045}
        isSun={name === 'sun'}
      />)}
    </Suspense>
  </>;
}

export default function CelestialCanvas({ body = 'all' }: { body?: 'all' | 'sun' | 'earth' | 'moon' }) {
  const a11y = useA11yEnabled();
  if (a11y) return null;
  return <div className="celestial-canvas" aria-hidden="true">
    <Canvas orthographic camera={{ position: [0, 0, 8], left: -4.1, right: 4.1, top: 2.4, bottom: -2.4, near: 0.1, far: 30 }} dpr={[1, 1.25]} gl={{ alpha: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping }} fallback={<div className="celestial-fallback" />}>
      <PlanetRow body={body} />
    </Canvas>
  </div>;
}
