import { useRef, useMemo } from 'react';
import { Vector3 } from 'three';
import { useGardenStore } from '../stores/gardenStore';
import { GardenElement } from './GardenElement';
import { TreeInstanced } from './TreeInstanced';

export function Scene() {
  const groundRef = useRef<THREE.Mesh>(null);
  const elements = useGardenStore((state) => state.elements);
  const selectedTool = useGardenStore((state) => state.selectedTool);
  const selectedVariant = useGardenStore((state) => state.selectedVariant);
  const selectedExternalModel = useGardenStore((state) => state.selectedExternalModel);
  const addElement = useGardenStore((state) => state.addElement);
  const addExternalElement = useGardenStore((state) => state.addExternalElement);
  const selectElement = useGardenStore((state) => state.selectElement);

  // 分离树木元素和非树木元素
  const { treeElements, otherElements } = useMemo(() => {
    const trees: typeof elements = [];
    const others: typeof elements = [];

    elements.forEach((element) => {
      // 只对程序化树木使用实例化渲染
      if (element.type === 'tree' && element.source !== 'external') {
        trees.push(element);
      } else {
        others.push(element);
      }
    });

    return { treeElements: trees, otherElements: others };
  }, [elements]);

  // 点击地面放置元素
  const handleGroundClick = (event: any) => {
    event.stopPropagation();

    if (selectedTool) {
      const point = event.point;
      addElement(selectedTool, selectedVariant, new Vector3(point.x, 0, point.z));
    } else if (selectedExternalModel) {
      const point = event.point;
      addExternalElement(
        selectedExternalModel.category,
        selectedExternalModel.modelId,
        new Vector3(point.x, 0, point.z)
      );
    } else {
      selectElement(null);
    }
  };

  return (
    <>
      {/* 环境光 */}
      <ambientLight intensity={0.6} />

      {/* 方向光（太阳光） */}
      <directionalLight
        position={[10, 20, 10]}
        intensity={1}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={30}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
      />

      {/* 半球光 */}
      <hemisphereLight intensity={0.3} groundColor="#8fbc8f" />

      {/* 地面 */}
      <mesh
        ref={groundRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onClick={handleGroundClick}
      >
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#90EE90" />
      </mesh>

      {/* 网格辅助线 */}
      <gridHelper args={[100, 100, '#666666', '#999999']} position={[0, 0.01, 0]} />

      {/* 树木实例化渲染 (性能优化) */}
      <TreeInstanced trees={treeElements} />

      {/* 其他园林元素 */}
      {otherElements.map((element) => (
        <GardenElement key={element.id} data={element} />
      ))}

      {/* 天空背景 */}
      <color attach="background" args={['#87CEEB']} />

      {/* 雾效果 */}
      <fog attach="fog" args={['#87CEEB', 20, 100]} />
    </>
  );
}
