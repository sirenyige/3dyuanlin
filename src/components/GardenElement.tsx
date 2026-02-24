import { useRef, useMemo } from 'react';
import { Group } from 'three';
import type { ThreeEvent } from '@react-three/fiber';
import { GardenElementData } from '../types/garden';
import { createRockery } from '../models/Rockery';
import { createTree } from '../models/Tree';
import { createPavilion } from '../models/Pavilion';
import { useGardenStore } from '../stores/gardenStore';
import { ExternalModel } from './ExternalModel';

interface GardenElementProps {
  data: GardenElementData;
}

export function GardenElement({ data }: GardenElementProps) {
  // 外部模型使用单独的组件渲染
  if (data.source === 'external' && data.externalRef) {
    return <ExternalModel data={data} />;
  }

  return <ProceduralModel data={data} />;
}

// 程序化模型组件
function ProceduralModel({ data }: GardenElementProps) {
  const groupRef = useRef<Group>(null);
  const selectElement = useGardenStore((state) => state.selectElement);
  const selectedElementId = useGardenStore((state) => state.selectedElementId);
  const removeElement = useGardenStore((state) => state.removeElement);

  const isSelected = selectedElementId === data.id;

  // 创建模型
  const model = useMemo(() => {
    switch (data.type) {
      case 'rockery':
        return createRockery(data.variant);
      case 'tree':
        return createTree(data.variant);
      case 'pavilion':
        return createPavilion(data.variant);
      default:
        return new Group();
    }
  }, [data.type, data.variant]);

  // 点击处理
  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    selectElement(data.id);
  };

  // 右键删除
  const handleContextMenu = (event: ThreeEvent<MouseEvent>) => {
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

      {/* 模型 */}
      <primitive
        object={model}
        castShadow
        receiveShadow
        onClick={handleClick}
        onContextMenu={handleContextMenu}
      />
    </group>
  );
}
