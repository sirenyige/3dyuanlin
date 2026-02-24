[根目录](../../CLAUDE.md) > **src** > **components**

# components 模块

## 模块职责

React 组件层，负责3D渲染容器和UI交互组件。包含3D画布初始化、场景管理和园林元素渲染。

---

## 入口与启动

| 文件 | 职责 | 关键导出 |
|------|------|---------|
| `Canvas3D.tsx` | 3D画布容器，初始化 React Three Fiber | `Canvas3D` 组件 |
| `Scene.tsx` | 场景管理，包含灯光、地面、元素渲染 | `Scene` 组件 |
| `GardenElement.tsx` | 单个园林元素的渲染与交互 | `GardenElement` 组件 |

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
- 环境光 (ambientLight) + 方向光 (directionalLight) + 半球光 (hemisphereLight)
- 可点击地面 (点击放置元素)
- 网格辅助线
- 遍历渲染所有 GardenElement

### GardenElement

```typescript
interface GardenElementProps {
  data: GardenElementData;  // 元素数据 (位置、旋转、缩放、类型等)
}

<GardenElement data={elementData} />
```

交互:
- 左键点击: 选中元素
- 右键点击: 删除元素
- 选中时显示黄色高亮环

---

## 关键依赖与配置

### 依赖

```typescript
// Canvas3D.tsx
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

// Scene.tsx
import { useGardenStore } from '../stores/gardenStore';
import { GardenElement } from './GardenElement';

// GardenElement.tsx
import { createRockery } from '../models/Rockery';
import { createTree } from '../models/Tree';
import { createPavilion } from '../models/Pavilion';
```

### 状态连接

组件通过 `useGardenStore` 订阅状态:
- `elements`: 渲染元素列表
- `selectedTool`: 当前选中的工具类型
- `selectedVariant`: 当前选中的样式变体
- `addElement`: 添加元素动作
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
  position: Vector3;    // 位置
  rotation: Euler;      // 旋转
  scale: Vector3;       // 缩放
}
```

---

## 测试与质量

当前状态: **无测试**

建议添加:
- 组件渲染测试 (React Testing Library)
- 交互事件测试 (点击、右键)
- 3D场景快照测试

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
在 `GardenElement.tsx` 的 `group` 元素上添加事件处理器:
```typescript
<group
  onClick={handleClick}
  onContextMenu={handleContextMenu}
  onPointerOver={handleHover}  // 添加悬停效果
>
```

---

## 相关文件清单

| 文件 | 大小 | 说明 |
|------|------|------|
| `Canvas3D.tsx` | ~25行 | 3D画布容器 |
| `Scene.tsx` | ~75行 | 场景管理 |
| `GardenElement.tsx` | ~70行 | 元素渲染组件 |

---

## 变更记录 (Changelog)

### 2026-02-24
- 初始化模块文档
