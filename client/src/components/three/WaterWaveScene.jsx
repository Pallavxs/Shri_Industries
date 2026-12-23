import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';

export default function WaterWaveScene({ paused = false }) {
  const meshRef = useRef();

  const initialY = useMemo(() => -1.55, []);

  useFrame(({ clock }) => {
    if (paused || !meshRef.current) return;
    const t = clock.getElapsedTime();
    const pos = meshRef.current.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const wave = Math.sin(x * 1.1 + t * 1.6) * 0.08 + Math.cos(y * 1.4 + t * 1.2) * 0.05;
      pos.setZ(i, wave);
    }
    pos.needsUpdate = true;
  });

  return (
    <mesh
      ref={meshRef}
      position={[0, initialY, -1.2]}
      rotation={[-Math.PI / 2.4, 0, 0]}
    >
      <planeGeometry args={[10, 3.2, 24, 10]} />
      <meshStandardMaterial
        color="#0755A0"
        roughness={0.25}
        metalness={0.15}
        transparent
        opacity={0.55}
      />
    </mesh>
  );
}
