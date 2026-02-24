import { useGLTF } from '@react-three/drei';
import { useMemo } from 'react';
import { Group } from 'three';

export function useExternalModel(category: string, modelId: string): Group {
  const modelPath = `/models/${category}/${modelId}.glb`;
  const { scene } = useGLTF(modelPath);

  // 克隆场景以避免共享状态
  const model = useMemo(() => {
    const clone = scene.clone();
    // 启用阴影
    clone.traverse((child) => {
      if ((child as any).isMesh) {
        (child as any).castShadow = true;
        (child as any).receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  return model;
}

// 预加载函数
export function preloadExternalModel(category: string, modelId: string): void {
  useGLTF.preload(`/models/${category}/${modelId}.glb`);
}
