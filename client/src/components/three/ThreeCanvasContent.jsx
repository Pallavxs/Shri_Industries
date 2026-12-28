import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import FloatingBubbles from './FloatingBubbles';
import WaterWaveScene from './WaterWaveScene';

function LimeLightProductPlane({ paused = false }) {
  const meshRef = useRef();
  const texture = useTexture('/images/limelight-pouch.jpg');

  useFrame(({ clock }) => {
    if (paused || !meshRef.current) return;
    const t = clock.getElapsedTime();
    meshRef.current.position.y = Math.sin(t * 1.1) * 0.08;
    meshRef.current.rotation.y = Math.sin(t * 0.5) * 0.06;
  });

  return (
    <mesh ref={meshRef} position={[1.55, 0.05, 0.2]}>
      <planeGeometry args={[1.95, 1.73]} />
      <meshStandardMaterial map={texture} roughness={0.35} metalness={0.05} />
    </mesh>
  );
}

export default function ThreeCanvasContent({ isVisible, showProductPlane, compact }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 4.6], fov: 45 }}
      frameloop={isVisible ? 'always' : 'never'}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      style={{ pointerEvents: 'none' }}
    >
      <ambientLight intensity={1.0} color="#F4F8FC" />
      <directionalLight position={[3, 4, 4]} intensity={1.05} color="#FFFFFF" />
      <pointLight position={[-3, 2, 2]} intensity={0.85} color="#16B9D1" />

      <FloatingBubbles paused={!isVisible} />
      {!compact && <WaterWaveScene paused={!isVisible} />}
      {showProductPlane && <LimeLightProductPlane paused={!isVisible} />}
    </Canvas>
  );
}
