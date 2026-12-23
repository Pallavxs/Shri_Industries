import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const BUBBLE_SPECS = [
  { pos: [-2.6, 0.9, -0.8], scale: 0.34, speed: 0.65, phase: 0.2 },
  { pos: [-1.8, -0.6, 0.4], scale: 0.22, speed: 0.85, phase: 1.4 },
  { pos: [-0.9, 1.3, -1.1], scale: 0.28, speed: 0.55, phase: 2.1 },
  { pos: [1.1, 1.1, -0.6], scale: 0.38, speed: 0.7, phase: 0.8 },
  { pos: [2.2, -0.4, 0.3], scale: 0.26, speed: 0.9, phase: 3.1 },
  { pos: [2.7, 0.8, -0.9], scale: 0.31, speed: 0.6, phase: 1.9 },
  { pos: [0.2, -1.0, 0.6], scale: 0.19, speed: 0.95, phase: 2.7 },
  { pos: [-2.2, 0.1, 0.7], scale: 0.16, speed: 1.05, phase: 0.5 },
  { pos: [1.6, 0.3, 0.8], scale: 0.21, speed: 0.75, phase: 4.0 },
  { pos: [0.5, 1.4, 0.2], scale: 0.17, speed: 0.82, phase: 3.5 },
];

export default function FloatingBubbles({ paused = false }) {
  const groupRef = useRef();
  const pointsRef = useRef();

  const particlePositions = useMemo(() => {
    const count = 36;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = ((i % 9) - 4) * 0.75;
      arr[i * 3 + 1] = ((i % 6) - 2.5) * 0.55;
      arr[i * 3 + 2] = ((i % 4) - 2) * 0.4;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();

    if (groupRef.current) {
      groupRef.current.children.forEach((mesh, idx) => {
        const spec = BUBBLE_SPECS[idx];
        if (!spec) return;
        mesh.position.y = spec.pos[1] + Math.sin(t * spec.speed + spec.phase) * 0.25;
        mesh.position.x = spec.pos[0] + Math.cos(t * spec.speed * 0.7 + spec.phase) * 0.12;
      });
    }

    if (pointsRef.current) {
      pointsRef.current.rotation.y = t * 0.04;
    }
  });

  return (
    <>
      <group ref={groupRef}>
        {BUBBLE_SPECS.map((b, idx) => (
          <mesh key={idx} position={b.pos} scale={b.scale}>
            <sphereGeometry args={[1, 20, 20]} />
            <meshPhysicalMaterial
              color="#ffffff"
              transparent
              opacity={0.34}
              roughness={0.08}
              metalness={0.05}
              clearcoat={1}
              clearcoatRoughness={0.05}
            />
          </mesh>
        ))}
      </group>

      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particlePositions.length / 3}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.055}
          color="#FFCC00"
          transparent
          opacity={0.7}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
}
