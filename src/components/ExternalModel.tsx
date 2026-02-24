import { useRef, useMemo, Suspense } from 'react';
import { Group } from 'three';
import type { ThreeEvent } from '@react-three/fiber';
import { useExternalModel } from '../hooks/useExternalModel';
import { GardenElementData } from '../types/garden';
import { useGardenStore } from '../stores/gardenStore';

interface ExternalModelProps {
  data: GardenElementData;
}

export function ExternalModel({ data }: ExternalModelProps) {
  return (
    <Suspense fallback={<LoadingPlaceholder data={data} />}>
      <ExternalModelContent data={data} />
    </Suspense>
  );
}

// 加载占位符组件
function LoadingPlaceholder({ data }: ExternalModelProps) {
  const groupRef = useRef<Group>(null);
  const selectElement = useGardenStore((state) => state.selectElement);
  const selectedElementId = useGardenStore((state) => state.selectedElementId);
  const removeElement = useGardenStore((state) => state.removeElement);

  const isSelected = selectedElementId === data.id;

  const handleClick = (event: React.ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    selectElement(data.id);
  };

  const handleContextMenu = (event: React.ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.nativeEvent?.preventDefault) {
      event.nativeEvent.preventDefault();
    }
    removeElement(data.id);
  };

  return (
    <group
      ref={groupRef}
      position={[data.position.x, data.position.y, data.position.z]}
      rotation={[data.rotation.x, data.rotation.y, data.rotation.z]}
      scale={[data.scale.x, data.scale.y, data.scale.z]}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
    >
      {/* 选中高亮框 */}
      {isSelected && (
        <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2, 2.2, 32]} />
          <meshBasicMaterial color="#ffff00" transparent opacity={0.5} />
        </mesh>
      )}

      {/* Wireframe 占位符 */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.5, 2, 1.5]} />
        <meshBasicMaterial color="#95a5a6" wireframe transparent opacity={0.5} />
      </mesh>

      {/* 加载指示器 */}
      <mesh position={[0, 2.5, 0]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshBasicMaterial color="#f39c12" />
      </mesh>
    </group>
  );
}

// 实际内容组件
function ExternalModelContent({ data }: ExternalModelProps) {
  const groupRef = useRef<Group>(null);
  const selectElement = useGardenStore((state) => state.selectElement);
  const selectedElementId = useGardenStore((state) => state.selectedElementId);
  const removeElement = useGardenStore((state) => state.removeElement);

  const isSelected = selectedElementId === data.id;

  // 加载外部模型
  const model = useExternalModel(
    data.externalRef!.category,
    data.externalRef!.modelId
  );

  // 克隆模型以避免共享状态
  const clonedModel = useMemo(() => {
    const clone = model.clone();
    clone.traverse((child) => {
      if ((child as any).isMesh) {
        (child as any).castShadow = true;
        (child as any).receiveShadow = true;
      }
    });
    return clone;
  }, [model]);

  // 点击处理
  const handleClick = (event: React.ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    selectElement(data.id);
  };

  // 右键删除
  const handleContextMenu = (event: React.ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.nativeEvent?.preventDefault) {
      event.nativeEvent.preventDefault();
    }
    removeElement(data.id);
  };

  return (
    <group
      ref={groupRef}
      position={[data.position.x, data.position.y, data.position.z]}
      rotation={[data.rotation.x, data.rotation.y, data.rotation.z]}
      scale={[data.scale.x, data.scale.y, data.scale.z]}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
    >
      {/* 选中高亮框 */}
      {isSelected && (
        <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2, 2.2, 32]} />
          <meshBasicMaterial color="#ffff00" transparent opacity={0.5} />
        </mesh>
      )}

      {/* 外部模型 */}
      <primitive
        object={clonedModel}
        castShadow
        receiveShadow
        onClick={handleClick}
        onContextMenu={handleContextMenu}
      />
    </group>
  );
}
