[根目录](../../CLAUDE.md) > **src** > **types**

# types 模块

## 模块职责

TypeScript 类型定义中心。包含所有数据结构、类型别名和常量定义。

---

## 入口与启动

| 文件 | 职责 | 关键导出 |
|------|------|---------|
| `garden.ts` | 园林相关类型定义 | 接口、类型、常量数组 |

---

## 对外接口

### 核心类型

```typescript
// 元素类型枚举
type ElementType = 'rockery' | 'tree' | 'pavilion';

// 元素数据接口
interface GardenElementData {
  id: string;
  type: ElementType;
  variant: number;
  position: Vector3;
  rotation: Euler;
  scale: Vector3;
}

// 场景数据接口
interface GardenScene {
  name: string;
  elements: GardenElementData[];
  createdAt: string;
  updatedAt: string;
}

// 元素定义接口
interface ElementDefinition {
  type: ElementType;
  name: string;
  icon: string;
  variants: number;
  variantNames: string[];
}
```

### 常量定义

```typescript
// 元素类型定义列表
export const ELEMENT_DEFINITIONS: ElementDefinition[] = [
  {
    type: 'rockery',
    name: '假山',
    icon: '🪨',
    variants: 3,
    variantNames: ['层叠假山', '孤峰假山', '溶洞假山'],
  },
  {
    type: 'tree',
    name: '树木',
    icon: '🌳',
    variants: 3,
    variantNames: ['古松', '垂柳', '梧桐'],
  },
  {
    type: 'pavilion',
    name: '亭子',
    icon: '🏛️',
    variants: 3,
    variantNames: ['六角亭', '四方亭', '长廊'],
  },
];
```

---

## 关键依赖与配置

```typescript
import { Vector3, Euler } from 'three';
```

依赖说明:
- 使用 Three.js 的 `Vector3` 和 `Euler` 类型表示3D空间数据
- 这些类型在序列化时需要特殊处理 (见 utils/storage.ts)

---

## 数据模型

### 类型关系图

```
GardenScene
    ├── name: string
    ├── elements: GardenElementData[]
    ├── createdAt: string
    └── updatedAt: string

GardenElementData
    ├── id: string
    ├── type: ElementType ('rockery' | 'tree' | 'pavilion')
    ├── variant: number (0-2)
    ├── position: Vector3
    ├── rotation: Euler
    └── scale: Vector3

ElementDefinition
    ├── type: ElementType
    ├── name: string (显示名称)
    ├── icon: string (emoji)
    ├── variants: number (变体数量)
    └── variantNames: string[] (变体名称)
```

---

## 测试与质量

当前状态: **无测试**

类型定义本身不需要测试，但应确保:
- 所有类型都被正确使用
- 序列化/反序列化与类型兼容

---

## 常见问题 (FAQ)

### Q: 如何添加新的元素类型?

1. 扩展 `ElementType`:
```typescript
type ElementType = 'rockery' | 'tree' | 'pavilion' | 'bridge';
```

2. 在 `ELEMENT_DEFINITIONS` 中添加定义:
```typescript
{
  type: 'bridge',
  name: '小桥',
  icon: '🌉',
  variants: 2,
  variantNames: ['石拱桥', '木桥'],
}
```

3. 在 `models/` 创建对应的模型生成器
4. 在 `GardenElement.tsx` 中添加渲染逻辑

### Q: 如何修改变体数量?

更新对应类型的 `variants` 和 `variantNames`:
```typescript
{
  type: 'tree',
  name: '树木',
  icon: '🌳',
  variants: 4,  // 从3改为4
  variantNames: ['古松', '垂柳', '梧桐', '银杏'],  // 添加新名称
}
```

然后在对应的模型文件中添加新的变体生成逻辑。

---

## 相关文件清单

| 文件 | 大小 | 说明 |
|------|------|------|
| `garden.ts` | ~52行 | 所有类型定义 |

---

## 变更记录 (Changelog)

### 2026-02-24
- 初始化模块文档
