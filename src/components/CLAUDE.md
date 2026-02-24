[根目录](../../CLAUDE.md) > **src** > **components**

# components 模块

## 模块职责

React 组件层，负责3D渲染容器和UI交互组件。包含3D画布初始化、场景管理、园林元素渲染、模型选择器和预加载器。

---

## 入口与启动

| 文件 | 职责 | 关键导出 |
|------|------|---------|
| `Canvas3D.tsx` | 3D画布容器，初始化 React Three Fiber | `Canvas3D` 组件 |
| `Scene.tsx` | 场景管理，包含灯光、地面、元素渲染 | `Scene` 组件 |
| `GardenElement.tsx` | 程序化园林元素渲染与交互 | `GardenElement` 组件 |
| `ExternalModel.tsx` | 外部GLB模型渲染与交互 | `ExternalModel` 组件 |
| `ModelSelector.tsx` | 模型选择器UI | `ModelSelector` 组件 |
| `ModelPreloader.tsx` | 模型预加载进度界面 | `ModelPreloader` 组件 |
| `TreeInstanced.tsx` | 树木实例化渲染(性能优化) | `TreeInstanced` 组件 |

---

## 对外接口

### Canvas3D

```typescript
// 无 props，使用默认配置
<Canvas3D />
```

配置项:
- 相机位置: `[15, 15, 15]`，FOV: 50
- 启用阴影、抗锯齿
- OrbitControls: 支持平移、缩放、旋转

### Scene

```typescript
// 无 props，内部使用 gardenStore
<Scene />
```

功能:
- 环境光 + 方向光 + 半球光
- 可点击地面 (点击放置元素)
- 网格辅助线
- 分离渲染树木(实例化)和其他元素

### GardenElement

```typescript
interface GardenElementProps {
  data: GardenElementData;  // 元素数据
}

<GardenElement data={elementData} />
```

交互:
- 左键点击: 选中元素
- 右键点击: 删除元素
- 选中时显示黄色高亮环

### ExternalModel

```typescript
interface ExternalModelProps {
  data: GardenElementData;  // 必须包含 externalRef
}

<ExternalModel data={elementData} />
```

特性:
- Suspense 包装，异步加载
- 加载中显示 wireframe 占位符
- 克隆模型避免共享状态

### ModelSelector

```typescript
interface ModelSelectorProps {
  onSelect: (category: string, modelId: string) => void;
  selectedCategory?: string | null;
  selectedModelId?: string | null;
}

<ModelSelector
  onSelect={handleSelect}
  selectedCategory={selectedCategory}
  selectedModelId={selectedModelId}
/>
```

功能:
- 加载模型分类列表
- 分类标签切换
- 网格布局模型选择
- 缩略图显示

### ModelPreloader

```typescript
interface ModelPreloaderProps {
  children: React.ReactNode;
}

<ModelPreloader>
  <App />
</ModelPreloader>
```

功能:
- 启动时扫描并预加载所有GLB模型
- 显示加载进度条
- 加载完成后渲染子组件

### TreeInstanced

```typescript
interface TreeInstancedProps {
  trees: GardenElementData[];  // 仅程序化树木
}

<TreeInstanced trees={treeElements} />
```

功能:
- 使用 InstancedMesh 高效渲染大量树木
- 三层树冠 + 树干
- 选中高亮独立渲染

---

## 关键依赖与配置

### 依赖

```typescript
// 3D渲染
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Instances, Instance, useGLTF } from '@react-three/drei';

// 状态管理
import { useGardenStore } from '../stores/gardenStore';

// 模型生成
import { createRockery } from '../models/Rockery';
import { createTree } from '../models/Tree';
import { createPavilion } from '../models/Pavilion';

// 服务
import { loadAllModelCategories } from '../services/modelIndex';

// Hooks
import { useExternalModel } from '../hooks/useExternalModel';
```

### 状态连接

组件通过 `useGardenStore` 订阅状态:
- `elements`: 渲染元素列表
- `selectedTool`: 当前选中的工具类型
- `selectedVariant`: 当前选中的样式变体
- `selectedExternalModel`: 当前选中的外部模型
- `addElement`: 添加元素动作
- `addExternalElement`: 添加外部模型元素
- `selectElement`: 选中元素动作
- `removeElement`: 删除元素动作

---

## 数据模型

### GardenElementData (来自 types/garden)

```typescript
interface GardenElementData {
  id: string;           // UUID
  type: ElementType;    // 'rockery' | 'tree' | 'pavilion'
  variant: number;      // 0-2 样式变体索引
  source: ModelSource;  // 'procedural' | 'external'
  externalRef?: ExternalModelRef;  // 外部模型引用
  position: Vector3;    // 位置
  rotation: Euler;      // 旋转
  scale: Vector3;       // 缩放
}
```

### ModelCategory

```typescript
interface ModelCategory {
  id: 'trees' | 'buildings' | 'rockeries';
  name: string;
  icon: string;
  models: ExternalModelDefinition[];
}
```

---

## 组件关系图

```
App.tsx
  |
  +-- ModelPreloader (预加载界面)
  |     |
  |     +-- 加载进度条
  |     +-- children (App内容)
  |
  +-- 左侧工具栏
  |     +-- 场景名称输入
  |     +-- 操作按钮组
  |     +-- ModelSelector
  |           +-- 分类标签
  |           +-- 模型网格
  |
  +-- Canvas3D
        +-- Canvas (React Three Fiber)
              +-- OrbitControls
              +-- Scene
                    +-- 灯光组
                    +-- 地面 (可点击)
                    +-- 网格辅助线
                    +-- TreeInstanced (树木实例化)
                    |     +-- Instances (树干)
                    |     +-- Instances (树冠层1)
                    |     +-- Instances (树冠层2)
                    |     +-- Instances (树冠层3)
                    |     +-- 选中高亮环
                    +-- GardenElement (程序化模型)
                    |     +-- ProceduralModel
                    |           +-- primitive (模型)
                    |           +-- 选中高亮环
                    +-- ExternalModel (外部模型)
                          +-- Suspense
                                +-- LoadingPlaceholder
                                +-- ExternalModelContent
                                      +-- primitive (GLB模型)
                                      +-- 选中高亮环
```

---

## 测试与质量

当前状态: **无测试**

建议添加:
- 组件渲染测试 (React Testing Library)
- 交互事件测试 (点击、右键)
- 3D场景快照测试
- 模型加载状态测试

---

## 常见问题 (FAQ)

### Q: 如何调整相机初始位置?
在 `Canvas3D.tsx` 中修改 `camera` 属性:
```typescript
<Canvas camera={{ position: [x, y, z], fov: 50 }} >
```

### Q: 如何修改地面颜色?
在 `Scene.tsx` 中修改 `meshStandardMaterial`:
```typescript
<meshStandardMaterial color="#90EE90" />  // 改为其他颜色
```

### Q: 如何添加新的交互方式?
在组件的 `group` 元素上添加事件处理器:
```typescript
<group
  onClick={handleClick}
  onContextMenu={handleContextMenu}
  onPointerOver={handleHover}  // 添加悬停效果
>
```

### Q: 如何禁用模型预加载?
在 `main.tsx` 中移除 `ModelPreloader` 包装:
```typescript
// 原来
<ModelPreloader><App /></ModelPreloader>

// 改为
<App />
```

### Q: 如何调整模型选择器布局?
在 `ModelSelector.tsx` 中修改 `gridTemplateColumns`:
```typescript
gridTemplateColumns: 'repeat(3, 1fr)',  // 改为3列
```

---

## 相关文件清单

| 文件 | 大小 | 说明 |
|------|------|------|
| `Canvas3D.tsx` | ~25行 | 3D画布容器 |
| `Scene.tsx` | ~106行 | 场景管理 |
| `GardenElement.tsx` | ~90行 | 程序化元素渲染 |
| `ExternalModel.tsx` | ~144行 | 外部模型渲染 |
| `ModelSelector.tsx` | ~182行 | 模型选择器 |
| `ModelPreloader.tsx` | ~146行 | 模型预加载 |
| `TreeInstanced.tsx` | ~118行 | 树木实例化 |

---

## 变更记录 (Changelog)

### 2026-02-24 23:36
- 更新组件列表，添加外部模型和实例化渲染组件
- 添加组件关系图
- 更新接口文档

### 2026-02-24
- 初始化模块文档
