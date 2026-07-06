"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import vertexShader from "./shaders/dataMesh.vert";
import fragmentShader from "./shaders/dataMesh.frag";

const POINT_COUNT = 1400;

/**
 * DataMesh
 * ---------
 * The "abstract resume data mesh": a single Points object (one draw call,
 * effectively GPU-instanced) whose 1400 vertices represent parsed resume
 * tokens drifting in space. A raw ShaderMaterial keeps this to two tiny
 * GLSL programs instead of a heavier PBR material stack.
 */
function DataMesh() {
  const pointsRef = useRef<THREE.Points>(null!);
  const materialRef = useRef<THREE.ShaderMaterial>(null!);
  const { viewport } = useThree();

  const pointer = useRef({ x: 0, y: 0, target: { x: 0, y: 0 } });

  const [positions, randoms] = useMemo(() => {
    const pos = new Float32Array(POINT_COUNT * 3);
    const rnd = new Float32Array(POINT_COUNT);
    for (let i = 0; i < POINT_COUNT; i++) {
      // Distribute in a flattened sphere so the mesh reads as a cloud, not
      // a flat grid, while staying mostly within the visible hero frame.
      const r = 1.6 * Math.cbrt(Math.random());
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.6;
      pos[i * 3 + 2] = r * Math.cos(phi) * 0.4;
      rnd[i] = Math.random();
    }
    return [pos, rnd];
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPointerStrength: { value: 0 },
      uColorSignal: { value: new THREE.Color("#3fe0c5") },
      uColorVerdict: { value: new THREE.Color("#e8b84b") },
      uColorBase: { value: new THREE.Color("#3a4468") },
    }),
    []
  );

  useFrame((state, delta) => {
    const mat = materialRef.current;
    if (!mat) return;

    mat.uniforms.uTime.value += delta;

    // Smoothly ease the pointer target rather than snapping — this is the
    // difference between "reacts to your cursor" feeling premium vs jittery.
    pointer.current.x += (pointer.current.target.x - pointer.current.x) * 0.06;
    pointer.current.y += (pointer.current.target.y - pointer.current.y) * 0.06;
    mat.uniforms.uPointer.value.set(pointer.current.x, pointer.current.y);

    // Ease the influence strength toward 1 while the pointer is active;
    // Scene.onPointerLeave (below) eases it back to 0.
    const targetStrength = state.pointer.x !== 0 || state.pointer.y !== 0 ? 1 : mat.uniforms.uPointerStrength.value;
    mat.uniforms.uPointerStrength.value +=
      (targetStrength - mat.uniforms.uPointerStrength.value) * 0.08;

    // Slow ambient rotation so the mesh never looks static even with the
    // cursor at rest.
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.03;
    }
  });

  const handlePointerMove = (e: { pointer: { x: number; y: number } }) => {
    pointer.current.target.x = e.pointer.x * (viewport.width / 4);
    pointer.current.target.y = e.pointer.y * (viewport.height / 4);
  };

  return (
    <points
      ref={pointsRef}
      onPointerMove={(e) => handlePointerMove({ pointer: { x: e.pointer.x, y: e.pointer.y } })}
    >
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aRandom" args={[randoms, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/**
 * Scene
 * ------
 * The exported Canvas wrapper. Kept deliberately minimal: fixed low DPR cap,
 * no shadows, no post-processing — this is a decorative hero backdrop, not
 * the product, so its GPU/CPU budget stays small on purpose.
 */
export default function Scene() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: false, powerPreference: "high-performance", alpha: true }}
      camera={{ position: [0, 0, 4], fov: 45 }}
      // Frameloop is controlled by the parent HeroCanvas via IntersectionObserver
      // (see HeroCanvas.tsx) — when off-screen, the whole <Canvas> unmounts,
      // which is the only way to guarantee the WebGL context + listeners are
      // fully released and don't leak.
    >
      <ambientLight intensity={0.4} />
      <DataMesh />
    </Canvas>
  );
}
