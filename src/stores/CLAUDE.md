[根目录](../../CLAUDE.md) > **src** > **stores**

# stores 模块

## 模块职责

全局状态管理。使用 Zustand 管理园林场景的状态，包括元素列表、选中状态、工具选择、外部模型选择等。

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

  // 外部模型相关
  selectedExternalModel: { category: string; modelId: string } | null;

  // Actions
  addElement: (type, variant, position) => void;
  addExternalElement: (category, modelId, position) => void;
  removeElement: (id) => void;
  updateElementPosition: (id, position) => void;
  updateElementRotation: (id, rotation) => void;
  selectElement: (id) => void;
  selectTool: (tool) => void;
  selectVariant: (variant) => void;
  selectExternalModel: (category, modelId) => void;
  setSceneName: (name) => void;
  loadScene: (elements, name) => void;
  clearScene: () => void;
}
```

---

## 关键依赖与配置

```typescript
import { create } from 'zustand';
import { GardenElementData, ElementType, ELEMENT_TO_EXTERNAL_MAP } from '../types/garden';
import { Vector3, Euler } from 'three';
```

### 初始状态

```typescript
{
  elements: [],
  selectedElementId: null,
  selectedTool: null,
  selectedVariant: 0,
  sceneName: '未命名园林',
  selectedExternalModel: null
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
  source: ModelSource;  // 'procedural' | 'external'
  externalRef?: ExternalModelRef;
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
添加程序化模型元素，自动映射到外部模型

```typescript
addElement: (type, variant, position) =>
  set((state) => {
    // 获取映射的外部模型配置
    const externalMap = ELEMENT_TO_EXTERNAL_MAP[type];
    const category = externalMap.category;
    const modelId = externalMap.models[variant] || externalMap.models[0];

    const newElement: GardenElementData = {
      id: crypto.randomUUID(),
      type,
      variant,
      source: 'external',  // 使用外部模型
      externalRef: { category, modelId },
      position: position.clone(),
      rotation: new Euler(0, Math.random() * Math.PI * 2, 0),
      scale: new Vector3(1, 1, 1),
    };
    return {
      elements: [...state.elements, newElement],
      selectedElementId: newElement.id,
      selectedTool: null,
    };
  })
```

### addExternalElement
直接添加外部模型元素

```typescript
addExternalElement: (category, modelId, position) =>
  set((state) => {
    const newElement: GardenElementData = {
      id: crypto.randomUUID(),
      type: 'tree', // 默认类型
      variant: 0,
      source: 'external',
      externalRef: { category: category as any, modelId },
      position: position.clone(),
      rotation: new Euler(0, Math.random() * Math.PI * 2, 0),
      scale: new Vector3(1, 1, 1),
    };
    return {
      elements: [...state.elements, newElement],
      selectedElementId: newElement.id,
      selectedExternalModel: null,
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

### selectExternalModel
选择外部模型

```typescript
selectExternalModel: (category, modelId) =>
  set({
    selectedExternalModel: category && modelId ? { category, modelId } : null,
    selectedTool: null,
    selectedElementId: null,
  })
```

---

## 状态流图

```
用户操作
    |
    +-- 选择模型 (ModelSelector)
    |     └── selectExternalModel(category, modelId)
    |           └── selectedExternalModel = { category, modelId }
    |
    +-- 点击地面 (Scene)
    |     |
    |     +-- selectedTool 存在?
    |     |     └── addElement(type, variant, position)
    |     |           └── 创建元素 (自动映射外部模型)
    |     |
    |     +-- selectedExternalModel 存在?
    |     |     └── addExternalElement(category, modelId, position)
    |     |           └── 创建外部模型元素
    |     |
    |     +-- 都不存在?
    |           └── selectElement(null)
    |
    +-- 点击元素 (GardenElement/ExternalModel)
    |     └── selectElement(id)
    |           └── selectedElementId = id
    |
    +-- 右键元素
    |     └── removeElement(id)
    |           └── elements = elements.filter(...)
    |
    +-- 加载场景 (App)
          └── loadScene(elements, name)
                └── 替换整个状态
```

---

## 测试与质量

当前状态: **无测试**

建议添加:
- 状态更新逻辑单元测试
- 与 storage 模块的集成测试
- Action 副作用测试

---

## 常见问题 (FAQ)

### Q: 如何添加新的状态字段?
1. 在 `GardenState` 接口中添加字段
2. 在 `create` 的初始值中添加默认值
3. 如需 action，添加对应的更新函数

示例:
```typescript
interface GardenState {
  // ... 现有字段
  undoStack: GardenElementData[][];
  pushUndo: () => void;
  undo: () => void;
}

// 在 create 中
{
  // ... 现有状态
  undoStack: [],
  pushUndo: () => set((state) => ({
    undoStack: [...state.undoStack, state.elements]
  })),
  undo: () => set((state) => {
    if (state.undoStack.length === 0) return state;
    const elements = state.undoStack[state.undoStack.length - 1];
    return {
      elements,
      undoStack: state.undoStack.slice(0, -1)
    };
  })
}
```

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

// 订阅变化
const unsubscribe = useGardenStore.subscribe((state) => {
  console.log('Elements changed:', state.elements);
});

// 取消订阅
unsubscribe();
```

### Q: 为什么 addElement 自动映射到外部模型?
为了统一使用高质量的GLB外部模型，程序化模型主要用于树木实例化渲染优化。所有通过工具栏添加的元素都会自动映射到对应的外部模型。

---

## 相关文件清单

| 文件 | 大小 | 说明 |
|------|------|------|
| `gardenStore.ts` | ~146行 | Zustand 状态定义 |

---

## 变更记录 (Changelog)

### 2026-02-24 23:36
- 添加外部模型相关状态和 Actions
- 添加状态流图
- 更新 addElement 说明（自动映射外部模型）

### 2026-02-24
- 初始化模块文档
