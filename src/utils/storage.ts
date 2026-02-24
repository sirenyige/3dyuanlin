import { GardenScene, GardenElementData, ElementType } from '../types/garden';
import { Vector3, Euler } from 'three';

const STORAGE_KEY = '3dyuanlin-scenes';

// 序列化场景
export function serializeScene(name: string, elements: GardenElementData[]): GardenScene {
  return {
    name,
    elements: elements.map((e) => ({
      ...e,
      position: { x: e.position.x, y: e.position.y, z: e.position.z },
      rotation: { x: e.rotation.x, y: e.rotation.y, z: e.rotation.z },
      scale: { x: e.scale.x, y: e.scale.y, z: e.scale.z },
    })),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  } as unknown as GardenScene;
}

// 反序列化场景
export function deserializeScene(sceneData: GardenScene): GardenElementData[] {
  return (sceneData.elements as any[]).map((e) => ({
    id: e.id,
    type: e.type as ElementType,
    variant: e.variant,
    source: (e.source as 'procedural' | 'external') || 'procedural',
    externalRef: e.externalRef,
    position: new Vector3(e.position.x, e.position.y, e.position.z),
    rotation: new Euler(e.rotation.x, e.rotation.y, e.rotation.z),
    scale: new Vector3(e.scale.x, e.scale.y, e.scale.z),
  }));
}

// 保存场景到 LocalStorage
export function saveScene(scene: GardenScene): void {
  const scenes = loadAllScenes();
  const existingIndex = scenes.findIndex((s) => s.name === scene.name);

  if (existingIndex >= 0) {
    scenes[existingIndex] = scene;
  } else {
    scenes.push(scene);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(scenes));
}

// 从 LocalStorage 加载所有场景
export function loadAllScenes(): GardenScene[] {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// 加载特定场景
export function loadScene(name: string): GardenScene | null {
  const scenes = loadAllScenes();
  return scenes.find((s) => s.name === name) || null;
}

// 删除场景
export function deleteScene(name: string): void {
  const scenes = loadAllScenes();
  const filtered = scenes.filter((s) => s.name !== name);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

// 导出场景为 JSON 文件
export function exportSceneToFile(scene: GardenScene): void {
  const dataStr = JSON.stringify(scene, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `${scene.name}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// 从文件导入场景
export function importSceneFromFile(file: File): Promise<GardenScene> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const scene = JSON.parse(e.target?.result as string) as GardenScene;
        resolve(scene);
      } catch (error) {
        reject(new Error('无效的场景文件格式'));
      }
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsText(file);
  });
}
