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
- 添加时间戳
- 返回完整的 GardenScene 对象

### deserializeScene

```typescript
function deserializeScene(sceneData: GardenScene): GardenElementData[]
```

功能:
- 将普通对象转为 Three.js 的 Vector3/Euler
- 返回元素数组供 store 使用

### exportSceneToFile

```typescript
function exportSceneToFile(scene: GardenScene): void
```

实现:
- 使用 `JSON.stringify(scene, null, 2)` 格式化 JSON
- 创建 Blob 对象
- 使用临时 `<a>` 元素触发下载

### importSceneFromFile

```typescript
function importSceneFromFile(file: File): Promise<GardenScene>
```

实现:
- 使用 `FileReader` 读取文件
- 解析 JSON
- 返回 GardenScene 对象

---

## 测试与质量

当前状态: **无测试**

建议添加:
- 序列化/反序列化单元测试
- LocalStorage 操作测试 (使用 mock)
- 文件导入导出测试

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
  // 调用后端 API
}

export async function loadScenesFromCloud(): Promise<GardenScene[]> {
  // 调用后端 API
}
```

### Q: 如何支持更多文件格式?
可以添加导出为 OBJ/GLTF 等3D格式的功能:
```typescript
export function exportSceneToOBJ(elements: GardenElementData[]): string {
  // 使用 Three.js 的 OBJExporter
}
```

---

## 相关文件清单

| 文件 | 大小 | 说明 |
|------|------|------|
| `storage.ts` | ~102行 | 存储工具函数 |

---

## 变更记录 (Changelog)

### 2026-02-24
- 初始化模块文档
