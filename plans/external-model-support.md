# 外部 3D 模型加载功能设计方案

## 背景与目标

### 问题
当前 3D 园林设计工具使用程序化生成的几何体（Rockery.ts, Tree.ts, Pavilion.ts 中的基础 Three.js 几何体组合），视觉效果较为简单和粗糙。

### 目标
支持加载外部 3D 模型文件，提供更精细、真实的园林元素模型，同时保持与现有系统的兼容性。

### 预期效果
- 用户可以放置来自外部模型文件的高精度树木、建筑、假山
- 支持模型分类管理和预览
- 与现有场景保存/加载功能兼容

---

## 3D 模型格式调研

### 推荐格式：GLTF / GLB ⭐⭐⭐⭐⭐

**优点：**
- Three.js 官方推荐格式
- 包含完整场景信息（几何体、材质、动画、相机）
- 文件体积小，加载快
- 支持 PBR 材质（基于物理的渲染）
- React Three Fiber 原生支持：`@react-three/drei` 提供 `useGLTF` hook

**使用方式：**
```typescript
import { useGLTF } from '@react-three/drei'
const { scene } = useGLTF('/models/tree.glb')
```

### 可选格式：OBJ ⭐⭐⭐

**优点：**
- 广泛支持，几乎所有 3D 软件都支持导出
- 格式简单，易于理解

**缺点：**
- 材质需要单独 MTL 文件
- 不支持动画
- 文件体积较大

**使用方式：**
```typescript
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader'
const obj = useLoader(OBJLoader, '/models/tree.obj')
```

### 可选格式：FBX ⭐⭐

**优点：**
- 行业标准格式
- 支持动画、骨骼

**缺点：**
- 需要额外引入 `three/examples/jsm/loaders/FBXLoader`
- 文件体积大
- 加载较慢

### OBJ 格式详细支持方案 ⭐⭐⭐⭐

**OBJ 格式特殊处理：**
- OBJ 文件通常需要配合 MTL 材质文件使用
- Three.js 的 OBJLoader 支持自动加载同名 MTL 文件
- 需要处理纹理图片路径问题

**文件命名规范：**
```
models/
├── tree.obj      # 模型文件
├── tree.mtl      # 材质文件（与 OBJ 同名）
└── tree_diffuse.png  # 纹理图片（MTL 中引用）
```

**加载方式：**
```typescript
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader'
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader'

// 方式1：自动加载 MTL（推荐）
const obj = useLoader(OBJLoader, '/models/tree.obj')

// 方式2：手动加载 MTL 后加载 OBJ
const materials = useLoader(MTLLoader, '/models/tree.mtl')
const objLoader = new OBJLoader()
objLoader.setMaterials(materials)
```

### 最终建议

**双格式支持策略：**

| 格式 | 优先级 | 适用场景 |
|------|--------|----------|
| GLB | 首选 | 新导入的模型、需要 PBR 材质 |
| OBJ | 兼容 | 现有 OBJ 资产、CAD 导出、简单几何 |

**支持的文件后缀：**
- `.glb` - 二进制 GLTF（推荐，单文件）
- `.gltf` - JSON GLTF（可能附带 .bin 和纹理文件）
- `.obj` - OBJ 模型（需要同名 MTL 文件支持材质）

---

## 文件结构设计

### 目录结构

```
public/
└── models/
    ├── trees/           # 树木模型（支持 GLB + OBJ）
    │   ├── pine.glb
    │   ├── willow.obj        # OBJ 模型
    │   ├── willow.mtl        # 配套材质文件
    │   ├── willow_diffuse.png # 纹理图片
    │   └── maple.glb
    ├── buildings/       # 建筑模型
    │   ├── pavilion.glb
    │   ├── bridge.obj        # OBJ 格式桥梁
    │   ├── bridge.mtl
    │   └── tower.glb
    └── rockeries/       # 假山模型
        ├── rockery1.glb
        ├── rockery2.obj      # OBJ 格式假山
        ├── rockery2.mtl
        └── stone.glb
```

### 元数据索引文件

每个分类目录下创建 `index.json` 用于描述可用模型：

```json
{
  "category": "trees",
  "name": "树木",
  "icon": "🌳",
  "models": [
    {
      "id": "pine",
      "name": "古松",
      "file": "pine.glb",
      "format": "glb",
      "thumbnail": "pine-thumb.png",
      "defaultScale": [1, 1, 1],
      "defaultY": 0
    },
    {
      "id": "willow",
      "name": "垂柳",
      "file": "willow.obj",
      "format": "obj",
      "thumbnail": "willow-thumb.png",
      "defaultScale": [1.2, 1.2, 1.2],
      "defaultY": 0
    }
  ]
}
```

---

## 类型系统扩展

### 扩展 ElementType 支持外部模型

```typescript
// types/garden.ts

// 元素来源类型
export type ModelSource = 'procedural' | 'external';

// 外部模型引用
export interface ExternalModelRef {
  category: 'trees' | 'buildings' | 'rockeries';
  modelId: string;
}

// 扩展后的元素数据
export interface GardenElementData {
  id: string;
  type: ElementType;
  variant: number;
  source: ModelSource;           // 新增：模型来源
  externalRef?: ExternalModelRef; // 新增：外部模型引用（仅当 source === 'external'）
  position: Vector3;
  rotation: Euler;
  scale: Vector3;
}

// 外部模型定义
export interface ExternalModelDefinition {
  id: string;
  name: string;
  category: 'trees' | 'buildings' | 'rockeries';
  file: string;
  format: 'glb' | 'gltf' | 'obj';  // 模型文件格式
  thumbnail?: string;
  defaultScale: [number, number, number];
  defaultY: number;
}

// 分类定义
export interface ModelCategory {
  id: 'trees' | 'buildings' | 'rockeries';
  name: string;
  icon: string;
  models: ExternalModelDefinition[];
}
```

---

## 加载器实现方案

### 1. 模型加载 Hook（支持 GLB + OBJ）

创建 `src/hooks/useExternalModel.ts`：

```typescript
import { useGLTF } from '@react-three/drei';
import { useLoader } from '@react-three/fiber';
import { useMemo } from 'react';
import { Group } from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader';

// 支持的模型格式
export type ModelFormat = 'glb' | 'gltf' | 'obj';

// 根据文件扩展名检测格式
function detectFormat(filename: string): ModelFormat {
  const ext = filename.split('.').pop()?.toLowerCase();
  if (ext === 'glb') return 'glb';
  if (ext === 'gltf') return 'gltf';
  if (ext === 'obj') return 'obj';
  return 'glb'; // 默认
}

// 统一模型加载 Hook
export function useExternalModel(
  category: string,
  modelId: string,
  format: ModelFormat = 'glb'
) {
  const basePath = `/models/${category}/${modelId}`;

  // GLB/GLTF 格式
  if (format === 'glb' || format === 'gltf') {
    const ext = format === 'glb' ? 'glb' : 'gltf';
    const { scene } = useGLTF(`${basePath}.${ext}`);
    return useCloneModel(scene);
  }

  // OBJ 格式 - 先加载 MTL，再加载 OBJ
  if (format === 'obj') {
    return useOBJModel(basePath);
  }

  return new Group();
}

// GLB 模型克隆
function useCloneModel(scene: Group) {
  return useMemo(() => {
    const clone = scene.clone();
    clone.traverse((child) => {
      if ((child as any).isMesh) {
        (child as any).castShadow = true;
        (child as any).receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);
}

// OBJ 模型加载（带 MTL 材质）
function useOBJModel(basePath: string): Group {
  // 使用 drei 的 useLoader 加载 OBJ
  const obj = useLoader(OBJLoader, `${basePath}.obj`, (loader) => {
    // 尝试加载同名 MTL 文件
    const mtlLoader = new MTLLoader();
    mtlLoader.setPath(basePath.substring(0, basePath.lastIndexOf('/') + 1));
    mtlLoader.load(
      `${basePath.split('/').pop()}.mtl`,
      (materials) => {
        materials.preload();
        (loader as OBJLoader).setMaterials(materials);
      },
      undefined,
      // MTL 加载失败时静默处理（使用默认材质）
      () => console.warn(`MTL file not found for ${basePath}`)
    );
  });

  return useMemo(() => {
    const clone = obj.clone();
    clone.traverse((child) => {
      if ((child as any).isMesh) {
        (child as any).castShadow = true;
        (child as any).receiveShadow = true;
      }
    });
    return clone;
  }, [obj]);
}

// 预加载函数
export function preloadExternalModel(
  category: string,
  modelId: string,
  format: ModelFormat = 'glb'
) {
  const basePath = `/models/${category}/${modelId}`;
  if (format === 'glb' || format === 'gltf') {
    useGLTF.preload(`${basePath}.${format}`);
  }
  // OBJ 预加载在组件中使用 useLoader 的 suspend 特性处理
}
```

### 2. 模型索引加载

创建 `src/services/modelIndex.ts`：

```typescript
import { ModelCategory } from '../types/garden';

const modelCache: Map<string, ModelCategory> = new Map();

export async function loadModelCategory(
  categoryId: 'trees' | 'buildings' | 'rockeries'
): Promise<ModelCategory> {
  if (modelCache.has(categoryId)) {
    return modelCache.get(categoryId)!;
  }

  const response = await fetch(`/models/${categoryId}/index.json`);
  if (!response.ok) {
    throw new Error(`Failed to load model category: ${categoryId}`);
  }

  const category = await response.json();
  modelCache.set(categoryId, category);
  return category;
}

export async function loadAllModelCategories(): Promise<ModelCategory[]> {
  const categories = ['trees', 'buildings', 'rockeries'];
  const results = await Promise.all(
    categories.map((cat) =>
      loadModelCategory(cat as any).catch(() => null)
    )
  );
  return results.filter((cat): cat is ModelCategory => cat !== null);
}
```

### 3. 修改 GardenElement 组件

```typescript
// components/GardenElement.tsx
import { useExternalModel } from '../hooks/useExternalModel';

export function GardenElement({ data }: GardenElementProps) {
  const groupRef = useRef<Group>(null);
  const selectElement = useGardenStore((state) => state.selectElement);
  const selectedElementId = useGardenStore((state) => state.selectedElementId);
  const removeElement = useGardenStore((state) => state.removeElement);

  const isSelected = selectedElementId === data.id;

  // 根据来源创建模型
  const model = useMemo(() => {
    // 外部模型
    if (data.source === 'external' && data.externalRef) {
      // 注意：实际实现需要使用 hook，这里展示逻辑
      // 实际代码需要将 useExternalModel 移到组件顶部
      return null;
    }

    // 程序化模型（原有逻辑）
    switch (data.type) {
      case 'rockery': return createRockery(data.variant);
      case 'tree': return createTree(data.variant);
      case 'pavilion': return createPavilion(data.variant);
      default: return new Group();
    }
  }, [data.type, data.variant, data.source, data.externalRef]);

  // ... 其余代码保持不变
}

// 分离外部模型元素组件
function ExternalModelElement({ data }: { data: GardenElementData }) {
  const model = useExternalModel(
    data.externalRef!.category,
    data.externalRef!.modelId
  );

  return (
    <group
      position={[data.position.x, data.position.y, data.position.z]}
      rotation={[data.rotation.x, data.rotation.y, data.rotation.z]}
      scale={[data.scale.x, data.scale.y, data.scale.z]}
    >
      <primitive object={model} castShadow receiveShadow />
    </group>
  );
}
```

---

## UI 设计

### 模型选择器组件

创建 `src/components/ModelSelector.tsx`：

```typescript
import { useState, useEffect } from 'react';
import { loadAllModelCategories } from '../services/modelIndex';
import { ModelCategory } from '../types/garden';

export function ModelSelector({ onSelect }: { onSelect: (category: string, modelId: string) => void }) {
  const [categories, setCategories] = useState<ModelCategory[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('trees');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllModelCategories().then((cats) => {
      setCategories(cats);
      setLoading(false);
    });
  }, []);

  const activeCat = categories.find((c) => c.id === activeCategory);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* 分类标签 */}
      <div style={{ display: 'flex', gap: '8px' }}>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            style={{
              padding: '8px 12px',
              backgroundColor: activeCategory === cat.id ? '#e74c3c' : '#34495e',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            <span>{cat.icon}</span> {cat.name}
          </button>
        ))}
      </div>

      {/* 模型网格 */}
      {loading ? (
        <div>加载中...</div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '8px'
        }}>
          {activeCat?.models.map((model) => (
            <button
              key={model.id}
              onClick={() => onSelect(activeCategory, model.id)}
              style={{
                padding: '12px',
                backgroundColor: '#34495e',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              {model.thumbnail ? (
                <img
                  src={`/models/${activeCategory}/${model.thumbnail}`}
                  alt={model.name}
                  style={{ width: '64px', height: '64px', objectFit: 'contain' }}
                />
              ) : (
                <div style={{ width: '64px', height: '64px', backgroundColor: '#2c3e50' }} />
              )}
              <span style={{ fontSize: '12px', color: 'white' }}>{model.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
```

### 修改 App.tsx 集成选择器

在左侧工具栏添加"外部模型"选项卡，与现有程序化模型并列：

```typescript
// App.tsx 修改
const [activeTab, setActiveTab] = useState<'procedural' | 'external'>('procedural');

// 在元素选择区域
<div>
  <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
    <button
      onClick={() => setActiveTab('procedural')}
      style={{
        flex: 1,
        padding: '8px',
        backgroundColor: activeTab === 'procedural' ? '#e74c3c' : '#34495e',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
      }}
    >
      程序化模型
    </button>
    <button
      onClick={() => setActiveTab('external')}
      style={{
        flex: 1,
        padding: '8px',
        backgroundColor: activeTab === 'external' ? '#e74c3c' : '#34495e',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
      }}
    >
      外部模型
    </button>
  </div>

  {activeTab === 'procedural' ? (
    // 原有程序化模型选择UI
    <div>...</div>
  ) : (
    // 外部模型选择器
    <ModelSelector onSelect={handleExternalModelSelect} />
  )}
</div>
```

---

## 状态管理扩展

### 扩展 gardenStore

```typescript
// stores/gardenStore.ts 添加

interface GardenState {
  // ... 原有状态

  // 外部模型相关
  selectedExternalModel: { category: string; modelId: string } | null;
  selectExternalModel: (category: string, modelId: string) => void;

  // 修改 addElement 支持外部模型
  addExternalElement: (category: string, modelId: string, position: Vector3) => void;
}

export const useGardenStore = create<GardenState>((set) => ({
  // ... 原有实现

  selectedExternalModel: null,

  selectExternalModel: (category, modelId) =>
    set({ selectedExternalModel: { category, modelId } }),

  addExternalElement: (category, modelId, position) =>
    set((state) => {
      const newElement: GardenElementData = {
        id: crypto.randomUUID(),
        type: 'tree', // 使用通用类型或新增 'external' 类型
        variant: 0,
        source: 'external',
        externalRef: { category, modelId },
        position: position.clone(),
        rotation: new Euler(0, Math.random() * Math.PI * 2, 0),
        scale: new Vector3(1, 1, 1),
      };
      return {
        elements: [...state.elements, newElement],
        selectedElementId: newElement.id,
        selectedExternalModel: null,
      };
    }),
}));
```

---

## 实施步骤

### Phase 1: 基础设施
1. 创建 `public/models/` 目录结构
2. 创建示例模型索引文件 `index.json`
3. 安装依赖：`@react-three/drei` 已包含 `useGLTF`

### Phase 2: 类型与服务层
1. 扩展 `types/garden.ts` 添加外部模型相关类型
2. 创建 `services/modelIndex.ts` 模型索引服务
3. 创建 `hooks/useExternalModel.ts` 模型加载 hook

### Phase 3: 渲染层
1. 重构 `components/GardenElement.tsx` 支持外部模型
2. 创建 `components/ExternalModel.tsx` 外部模型渲染组件
3. 确保外部模型正确投射和接收阴影

### Phase 4: UI 层
1. 创建 `components/ModelSelector.tsx` 模型选择器
2. 修改 `App.tsx` 添加选项卡切换（程序化/外部）
3. 集成模型选择器到主界面

### Phase 5: 状态层
1. 扩展 `stores/gardenStore.ts` 添加外部模型状态
2. 修改场景保存/加载逻辑支持外部模型引用
3. 测试序列化/反序列化

### Phase 6: 测试与优化
1. 准备示例 GLB 模型文件用于测试
2. 验证加载性能
3. 添加错误边界处理加载失败
4. 实现模型预加载优化

---

## 关键文件修改清单

| 文件 | 操作 | 说明 |
|------|------|------|
| `types/garden.ts` | 修改 | 添加外部模型类型定义 |
| `stores/gardenStore.ts` | 修改 | 扩展状态管理 |
| `components/GardenElement.tsx` | 修改 | 支持外部模型渲染 |
| `components/ExternalModel.tsx` | 新增 | 外部模型专用组件 |
| `components/ModelSelector.tsx` | 新增 | 模型选择器 UI |
| `services/modelIndex.ts` | 新增 | 模型索引服务 |
| `hooks/useExternalModel.ts` | 新增 | 模型加载 hook |
| `App.tsx` | 修改 | 集成新 UI |
| `public/models/*/index.json` | 新增 | 模型元数据 |
| `public/models/*/*.glb` | 新增 | 模型文件 |

---

## 验证计划

### 功能验证
1. 启动应用，切换到"外部模型"选项卡
2. 验证分类标签（树木/建筑/假山）正常显示
3. 点击模型缩略图，验证模型被选中
4. 点击地面，验证外部模型被正确放置
5. 验证外部模型可以选中、旋转、删除
6. 保存场景，验证外部模型引用被正确序列化
7. 重新加载场景，验证外部模型正确恢复

### 性能验证
1. 放置 10+ 个外部模型，验证帧率稳定
2. 测试模型加载时的加载状态显示
3. 验证重复放置相同模型时资源复用

### 错误处理验证
1. 删除模型文件，验证错误提示
2. 测试网络中断时的加载失败处理
3. 验证无效模型文件的友好错误信息

---

## 注意事项

1. **GLB 文件来源**：用户需要自己准备或从素材网站（Sketchfab, Poly Haven）下载 GLB 模型
2. **文件大小**：建议单个模型文件不超过 5MB，避免加载过慢
3. **材质兼容性**：GLB 使用 PBR 材质，与程序化模型的标准材质不同，但 Three.js 会自动处理
4. **坐标系**：GLB 模型可能使用不同坐标系，需要测试并调整 `defaultY` 确保模型正确放置在地面上
