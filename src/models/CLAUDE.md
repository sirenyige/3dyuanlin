[根目录](../../CLAUDE.md) > **src** > **models**

# models 模块

## 模块职责

程序化3D模型生成器。使用 Three.js 基础几何体组合生成假山、树木、亭子等园林元素模型。

---

## 入口与启动

| 文件 | 职责 | 关键导出 |
|------|------|---------|
| `Rockery.ts` | 假山模型生成 (3种样式) | `createRockery(variant)` |
| `Tree.ts` | 树木模型生成 (3种样式) | `createTree(variant)` |
| `Pavilion.ts` | 亭子模型生成 (3种样式) | `createPavilion(variant)` |

---

## 对外接口

### 统一接口

所有模型生成器遵循相同签名:

```typescript
function createXxx(variant: number): THREE.Group;
```

- `variant`: 0-2 的样式变体索引
- 返回: `THREE.Group` 包含完整模型

### 假山 (Rockery)

```typescript
import { createRockery } from './models/Rockery';

const rockery = createRockery(0);  // 层叠假山
const rockery = createRockery(1);  // 孤峰假山
const rockery = createRockery(2);  // 溶洞假山
```

实现细节:
- 使用 `DodecahedronGeometry` 创建不规则石块
- 使用 `ConeGeometry` 创建孤峰主峰
- 随机小石块增加自然感

### 树木 (Tree)

```typescript
import { createTree } from './models/Tree';

const tree = createTree(0);  // 古松
const tree = createTree(1);  // 垂柳
const tree = createTree(2);  // 梧桐
```

实现细节:
- **古松**: 多层锥形树冠 + 水平分支
- **垂柳**: 下垂柳条 + 球形顶部树冠
- **梧桐**: 宽阔扁球形树冠 + 挺直主干

### 亭子 (Pavilion)

```typescript
import { createPavilion } from './models/Pavilion';

const pavilion = createPavilion(0);  // 六角亭
const pavilion = createPavilion(1);  // 四方亭
const pavilion = createPavilion(2);  // 长廊
```

实现细节:
- **六角亭**: 6根柱子 + 双层六角屋顶 + 宝顶
- **四方亭**: 4根柱子 + 四角攒尖顶
- **长廊**: 延伸走廊结构 + 两侧栏杆

---

## 关键依赖与配置

```typescript
import * as THREE from 'three';
```

使用的 Three.js 组件:
- `THREE.Group` - 模型容器
- `THREE.Mesh` - 网格对象
- `THREE.MeshStandardMaterial` - 标准材质
- `THREE.CylinderGeometry` - 柱子/树干
- `THREE.ConeGeometry` - 屋顶/树冠
- `THREE.SphereGeometry` - 球形元素
- `THREE.DodecahedronGeometry` - 石块
- `THREE.BoxGeometry` - 基座/横梁

---

## 材质规范

### 假山材质
```typescript
{
  color: 0x808080,      // 灰色
  roughness: 0.9,       // 高粗糙度
  metalness: 0.1        // 低金属感
}
```

### 树木材质
```typescript
// 树干
color: 0x4a3728, roughness: 0.95

// 树叶
color: 0x1a4a1a, roughness: 0.8
```

### 亭子材质
```typescript
// 柱子
color: 0x8b0000, roughness: 0.6  // 深红色

// 屋顶
color: 0x2f4f4f, roughness: 0.7  // 深灰色

// 宝顶
color: 0xffd700, metalness: 0.8  // 金色
```

---

## 测试与质量

当前状态: **无测试**

建议添加:
- 模型生成单元测试
- 材质属性验证
- 几何体边界检查

---

## 常见问题 (FAQ)

### Q: 如何添加新的树种?
1. 在 `Tree.ts` 中创建新的生成函数 (参考 `createPineTree`)
2. 在 `createTree` 的 switch 中添加 case
3. 在 `types/garden.ts` 的 `ELEMENT_DEFINITIONS` 中更新变体名称

### Q: 如何调整模型大小?
修改生成函数中的 `scale` 或几何体参数:
```typescript
// 例如增大古松
const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.5, 5, 8);
```

### Q: 如何添加纹理?
使用 `THREE.TextureLoader` 加载纹理:
```typescript
const texture = new THREE.TextureLoader().load('/path/to/texture.jpg');
const material = new THREE.MeshStandardMaterial({ map: texture });
```

---

## 相关文件清单

| 文件 | 大小 | 说明 |
|------|------|------|
| `Rockery.ts` | ~157行 | 假山模型 (3种) |
| `Tree.ts` | ~224行 | 树木模型 (3种) |
| `Pavilion.ts` | ~347行 | 亭子模型 (3种) |

---

## 变更记录 (Changelog)

### 2026-02-24
- 初始化模块文档
