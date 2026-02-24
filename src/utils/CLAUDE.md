[根目录](../../CLAUDE.md) > **src** > **utils**

# utils 模块

## 模块职责

工具函数集合。提供场景数据的序列化、反序列化、LocalStorage 存储和文件导入导出功能。

---

## 入口与启动

| 文件 | 职责 | 关键导出 |
|------|------|---------|
| `storage.ts` | 存储相关工具函数 | 序列化、存储、文件操作 |

---

## 对外接口

### 序列化/反序列化

```typescript
import { serializeScene, deserializeScene } from './utils/storage';

// 序列化: 将元素数组转为可存储的场景对象
const scene = serializeScene('我的园林', elements);
// 返回: GardenScene 对象

// 反序列化: 将场景对象转为元素数组
const elements = deserializeScene(scene);
// 返回: GardenElementData[]
```

### LocalStorage 操作

```typescript
import { saveScene, loadAllScenes, loadScene, deleteScene } from './utils/storage';

// 保存场景
saveScene(scene);

// 加载所有场景
const scenes = loadAllScenes();

// 加载特定场景
const scene = loadScene('场景名称');

// 删除场景
deleteScene('场景名称');
```

### 文件导入导出

```typescript
import { exportSceneToFile, importSceneFromFile } from './utils/storage';

// 导出为 JSON 文件
exportSceneToFile(scene);
// 自动触发下载: {sceneName}.json

// 从文件导入
const scene = await importSceneFromFile(file);
// 返回: Promise<GardenScene>
```

---

## 关键依赖与配置

```typescript
import { GardenScene, GardenElementData, ElementType } from '../types/garden';
import { Vector3, Euler } from 'three';
```

### LocalStorage Key

```typescript
const STORAGE_KEY = '3dyuanlin-scenes';
```

---

## 数据模型

### 序列化格式

```typescript
// GardenElementData 序列化后
{
  id: string;
  type: ElementType;
  variant: number;
  source: 'procedural' | 'external';
  externalRef?: { category: string, modelId: string };
  position: { x: number, y: number, z: number },  // Vector3 转为普通对象
  rotation: { x: number, y: number, z: number },  // Euler 转为普通对象
  scale: { x: number, y: number, z: number }      // Vector3 转为普通对象
}

// GardenScene 完整结构
{
  name: string;
  elements: SerializedElement[];
  createdAt: string;  // ISO 8601 格式
  updatedAt: string;  // ISO 8601 格式
}
```

### LocalStorage 结构

```typescript
// Key: '3dyuanlin-scenes'
// Value: GardenScene[] (JSON 字符串)
[
  { name: '场景1', elements: [...], createdAt: '...', updatedAt: '...' },
  { name: '场景2', elements: [...], createdAt: '...', updatedAt: '...' }
]
```

---

## 函数详解

### serializeScene

```typescript
function serializeScene(name: string, elements: GardenElementData[]): GardenScene
```

功能:
- 将 Three.js 的 Vector3/Euler 转为普通对象
- 添加时间戳 (createdAt, updatedAt)
- 返回完整的 GardenScene 对象

实现:
```typescript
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
```

### deserializeScene

```typescript
function deserializeScene(sceneData: GardenScene): GardenElementData[]
```

功能:
- 将普通对象转为 Three.js 的 Vector3/Euler
- 保留 source 和 externalRef 字段
- 返回元素数组供 store 使用

实现:
```typescript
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
```

### saveScene

```typescript
function saveScene(scene: GardenScene): void
```

功能:
- 检查是否存在同名场景
- 存在则更新，不存在则添加
- 保存到 LocalStorage

实现:
```typescript
export function saveScene(scene: GardenScene): void {
  const scenes = loadAllScenes();
  const existingIndex = scenes.findIndex((s) => s.name === scene.name);

  if (existingIndex >= 0) {
    scenes[existingIndex] = scene;  // 更新
  } else {
    scenes.push(scene);  // 添加
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(scenes));
}
```

### exportSceneToFile

```typescript
function exportSceneToFile(scene: GardenScene): void
```

功能:
- 使用 `JSON.stringify(scene, null, 2)` 格式化 JSON
- 创建 Blob 对象
- 使用临时 `<a>` 元素触发下载
- 清理 URL 对象

实现:
```typescript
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
```

### importSceneFromFile

```typescript
function importSceneFromFile(file: File): Promise<GardenScene>
```

功能:
- 使用 `FileReader` 读取文件
- 解析 JSON
- 返回 GardenScene 对象
- 错误处理

实现:
```typescript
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
```

---

## 测试与质量

当前状态: **无测试**

建议添加:
- 序列化/反序列化单元测试
- LocalStorage 操作测试 (使用 mock)
- 文件导入导出测试
- 边界情况测试 (空场景、大量元素等)

---

## 常见问题 (FAQ)

### Q: 如何修改存储键名?
修改 `STORAGE_KEY` 常量:
```typescript
const STORAGE_KEY = 'my-app-scenes';
```

### Q: 如何添加云端存储?
可以扩展 storage.ts，添加:
```typescript
export async function saveSceneToCloud(scene: GardenScene): Promise<void> {
  const response = await fetch('/api/scenes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(scene),
  });
  if (!response.ok) throw new Error('保存失败');
}

export async function loadScenesFromCloud(): Promise<GardenScene[]> {
  const response = await fetch('/api/scenes');
  if (!response.ok) throw new Error('加载失败');
  return response.json();
}
```

### Q: 如何支持更多文件格式?
可以添加导出为 OBJ/GLTF 等3D格式的功能:
```typescript
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter';

export function exportSceneToOBJ(elements: GardenElementData[]): string {
  const exporter = new OBJExporter();
  const scene = new THREE.Scene();

  elements.forEach((el) => {
    // 创建模型并添加到场景
    const model = createModel(el);
    scene.add(model);
  });

  return exporter.parse(scene);
}
```

### Q: LocalStorage 有容量限制吗?
是的，通常为 5-10MB。如果场景很大，建议:
1. 使用 IndexedDB 替代
2. 压缩数据
3. 分块存储

### Q: 如何处理序列化中的循环引用?
Three.js 对象可能有循环引用。当前使用手动映射方式避免。如果需要更复杂的数据，可以使用:
```typescript
import { ObjectLoader } from 'three';

const loader = new ObjectLoader();
const json = object.toJSON();
const obj = loader.parse(json);
```

---

## 相关文件清单

| 文件 | 大小 | 说明 |
|------|------|------|
| `storage.ts` | ~104行 | 存储工具函数 |

---

## 变更记录 (Changelog)

### 2026-02-24 23:36
- 添加 source 和 externalRef 字段处理
- 添加函数详解实现
- 添加云端存储扩展建议

### 2026-02-24
- 初始化模块文档
