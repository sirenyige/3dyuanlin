import { useMemo } from 'react';
import { Instances, Instance } from '@react-three/drei';
import { Vector3, Euler } from 'three';
import type { ThreeEvent } from '@react-three/fiber';
import { GardenElementData } from '../types/garden';
import { useGardenStore } from '../stores/gardenStore';

interface TreeInstancedProps {
  trees: GardenElementData[];
}

// 树木实例化渲染组件 - 用于大量树木的高性能渲染
export function TreeInstanced({ trees }: TreeInstancedProps) {
  const selectElement = useGardenStore((state) => state.selectElement);
  const removeElement = useGardenStore((state) => state.removeElement);
  const selectedElementId = useGardenStore((state) => state.selectedElementId);

  const handleClick = (event: ThreeEvent<MouseEvent>, elementId: string) => {
    event.stopPropagation();
    selectElement(elementId);
  };

  const handleContextMenu = (event: ThreeEvent<MouseEvent>, elementId: string) => {
    event.stopPropagation();
    if (event.nativeEvent?.preventDefault) {
      event.nativeEvent.preventDefault();
    }
    removeElement(elementId);
  };

  if (trees.length === 0) return null;

  return (
    <group>
      {/* 树干实例化 */}
      <Instances limit={1000} range={trees.length}>
        <cylinderGeometry args={[0.15, 0.25, 2.5, 8]} />
        <meshStandardMaterial color="#4a3728" roughness={0.95} />
        {trees.map((tree) => (
          <Instance
            key={tree.id}
            position={[tree.position.x, tree.position.y + 1.25, tree.position.z]}
            rotation={[tree.rotation.x, tree.rotation.y, tree.rotation.z]}
            scale={[tree.scale.x, tree.scale.y, tree.scale.z]}
            onClick={(e) => handleClick(e, tree.id)}
            onContextMenu={(e) => handleContextMenu(e, tree.id)}
          />
        ))}
      </Instances>

      {/* 树冠实例化 - 第一层 */}
      <Instances limit={1000} range={trees.length}>
        <coneGeometry args={[1.8, 3, 8]} />
        <meshStandardMaterial color="#1a4a1a" roughness={0.8} />
        {trees.map((tree) => (
          <Instance
            key={tree.id}
            position={[tree.position.x, tree.position.y + 3.5, tree.position.z]}
            rotation={[tree.rotation.x, tree.rotation.y, tree.rotation.z]}
            scale={[tree.scale.x, tree.scale.y, tree.scale.z]}
            onClick={(e) => handleClick(e, tree.id)}
            onContextMenu={(e) => handleContextMenu(e, tree.id)}
          />
        ))}
      </Instances>

      {/* 树冠实例化 - 第二层 */}
      <Instances limit={1000} range={trees.length}>
        <coneGeometry args={[1.4, 2.5, 8]} />
        <meshStandardMaterial color="#2d5a2d" roughness={0.8} />
        {trees.map((tree) => (
          <Instance
            key={tree.id}
            position={[tree.position.x, tree.position.y + 5.5, tree.position.z]}
            rotation={[tree.rotation.x, tree.rotation.y, tree.rotation.z]}
            scale={[tree.scale.x, tree.scale.y, tree.scale.z]}
            onClick={(e) => handleClick(e, tree.id)}
            onContextMenu={(e) => handleContextMenu(e, tree.id)}
          />
        ))}
      </Instances>

      {/* 树冠实例化 - 第三层 */}
      <Instances limit={1000} range={trees.length}>
        <coneGeometry args={[0.9, 2, 8]} />
        <meshStandardMaterial color="#1a4a1a" roughness={0.8} />
        {trees.map((tree) => (
          <Instance
            key={tree.id}
            position={[tree.position.x, tree.position.y + 7, tree.position.z]}
            rotation={[tree.rotation.x, tree.rotation.y, tree.rotation.z]}
            scale={[tree.scale.x, tree.scale.y, tree.scale.z]}
            onClick={(e) => handleClick(e, tree.id)}
            onContextMenu={(e) => handleContextMenu(e, tree.id)}
          />
        ))}
      </Instances>

      {/* 选中高亮环 - 独立渲染 */}
      {trees.map((tree) => {
        const isSelected = selectedElementId === tree.id;
        if (!isSelected) return null;

        return (
          <mesh
            key={`highlight-${tree.id}`}
            position={[tree.position.x, tree.position.y + 0.1, tree.position.z]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[2, 2.2, 32]} />
            <meshBasicMaterial color="#ffff00" transparent opacity={0.5} />
          </mesh>
        );
      })}
    </group>
  );
}
