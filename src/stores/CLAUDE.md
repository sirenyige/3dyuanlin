[根目录](../../CLAUDE.md) > **src** > **stores**

# stores 模块

## 模块职责

全局状态管理。使用 Zustand 管理园林场景的状态，包括元素列表、选中状态、工具选择等。

---

## 入口与启动

| 文件 | 职责 | 关键导出 |
|------|------|---------|
| `gardenStore.ts` | 全局状态管理 | `useGardenStore` Hook |

---

## 对外接口

### useGardenStore

```typescript
import { useGardenStore } from './stores/gardenStore';

// 在组件中使用
const elements = useGardenStore((state) => state.elements);
const addElement = useGardenStore((state) => state.addElement);
```

### State 定义

```typescript
interface GardenState {
  // 数据
  elements: GardenElementData[];        // 场景中的所有元素
  selectedElementId: string | null;     // 当前选中的元素ID
  selectedTool: ElementType | null;     // 当前选中的工具类型
  selectedVariant: number;              // 当前选中的样式变体
  sceneName: string;                    // 场景名称

  // Actions
  addElement: (type, variant, position) => void;
  removeElement: (id) => void;
  updateElementPosition: (id, position) => void;
  updateElementRotation: (id, rotation) => void;
  selectElement: (id) => void;
  selectTool: (tool) => void;
  selectVariant: (variant) => void;
  setSceneName: (name) => void;
  loadScene: (elements, name) => void;
  clearScene: () => void;
}
```

---

## 关键依赖与配置

```typescript
import { create } from 'zustand';
import { GardenElementData, ElementType } from '../types/garden';
import { Vector3, Euler } from 'three';
```

### 初始状态

```typescript
{
  elements: [],
  selectedElementId: null,
  selectedTool: null,
  selectedVariant: 0,
  sceneName: '未命名园林'
}
```

---

## 数据模型

### GardenElementData

```typescript
interface GardenElementData {
  id: string;           // crypto.randomUUID() 生成
  type: ElementType;    // 'rockery' | 'tree' | 'pavilion'
  variant: number;      // 0-2
  position: Vector3;    // 位置向量
  rotation: Euler;      // 旋转欧拉角
  scale: Vector3;       // 缩放向量 (默认 1,1,1)
}
```

### ElementType

```typescript
type ElementType = 'rockery' | 'tree' | 'pavilion';
```

---

## Actions 详解

### addElement
添加新元素到场景

```typescript
addElement: (type, variant, position) =>
  set((state) => {
    const newElement: GardenElementData = {
      id: crypto.randomUUID(),
      type,
      variant,
      position: position.clone(),
      rotation: new Euler(0, Math.random() * Math.PI * 2, 0),
      scale: new Vector3(1, 1, 1),
    };
    return {
      elements: [...state.elements, newElement],
      selectedElementId: newElement.id,
      selectedTool: null,  // 放置后清除工具选择
    };
  })
```

### removeElement
从场景中删除元素

```typescript
removeElement: (id) =>
  set((state) => ({
    elements: state.elements.filter((e) => e.id !== id),
    selectedElementId: state.selectedElementId === id ? null : state.selectedElementId,
  }))
```

### loadScene
加载完整场景

```typescript
loadScene: (elements, name) =>
  set({
    elements,
    sceneName: name,
    selectedElementId: null,
    selectedTool: null,
  })
```

---

## 测试与质量

当前状态: **无测试**

建议添加:
- 状态更新逻辑单元测试
- 与 storage 模块的集成测试

---

## 常见问题 (FAQ)

### Q: 如何添加新的状态字段?
1. 在 `GardenState` 接口中添加字段
2. 在 `create` 的初始值中添加默认值
3. 如需 action，添加对应的更新函数

### Q: 如何订阅特定状态?
使用选择器函数避免不必要的重渲染:
```typescript
// 只订阅 elements，其他状态变化不会触发重渲染
const elements = useGardenStore((state) => state.elements);

// 订阅多个字段
const { selectedTool, selectedVariant } = useGardenStore(
  (state) => ({ selectedTool: state.selectedTool, selectedVariant: state.selectedVariant })
);
```

### Q: 如何在非组件中使用 store?
```typescript
import { useGardenStore } from './stores/gardenStore';

// 直接获取 state
const state = useGardenStore.getState();
state.addElement('tree', 0, new Vector3(0, 0, 0));
```

---

## 相关文件清单

| 文件 | 大小 | 说明 |
|------|------|------|
| `gardenStore.ts` | ~107行 | Zustand 状态定义 |

---

## 变更记录 (Changelog)

### 2026-02-24
- 初始化模块文档
