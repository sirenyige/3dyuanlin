import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Scene } from './Scene';

export function Canvas3D() {
  return (
    <Canvas
      shadows
      camera={{ position: [15, 15, 15], fov: 50 }}
      gl={{ antialias: true }}
      style={{ width: '100%', height: '100%' }}
    >
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={50}
        maxPolarAngle={Math.PI / 2 - 0.1}
      />
      <Scene />
    </Canvas>
  );
}
