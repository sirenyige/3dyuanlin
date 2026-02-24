[根目录](../../CLAUDE.md) > **src** > **services**

# services 模块

## 模块职责

服务层。提供模型索引加载、缓存和管理功能，负责从服务器获取模型分类和列表信息。

---

## 入口与启动

| 文件 | 职责 | 关键导出 |
|------|------|---------|
| `modelIndex.ts` | 模型索引服务 | `loadModelCategory`, `loadAllModelCategories`, `clearModelCache`, `getCachedCategory` |

---

## 对外接口

### loadModelCategory

加载指定分类的模型列表

```typescript
import { loadModelCategory } from '../services/modelIndex';

const treesCategory = await loadModelCategory('trees');
// 返回: ModelCategory { id: 'trees', name: '树木', icon: '🌳', models: [...] }
```

**参数:**
- `categoryId`: 分类ID ('trees' | 'buildings' | 'rockeries')

**返回:**
- `Promise<ModelCategory>`: 分类信息，包含模型列表

**特性:**
- 从 `/models/{categoryId}/index.json` 加载配置
- 使用内存缓存，避免重复请求
- 自动添加 categoryId 到返回对象

### loadAllModelCategories

加载所有模型分类

```typescript
import { loadAllModelCategories } from '../services/modelIndex';

const categories = await loadAllModelCategories();
// 返回: ModelCategory[] (过滤掉加载失败的分类)
```

**返回:**
- `Promise<ModelCategory[]>`: 所有成功加载的分类

**特性:**
- 并行加载三个分类
- 单个分类加载失败不影响其他分类
- 过滤掉加载失败的 null 结果

### clearModelCache

清除模型缓存

```typescript
import { clearModelCache } from '../services/modelIndex';

clearModelCache();  // 清空所有缓存
```

**用途:**
- 开发时强制重新加载配置
- 模型列表更新后刷新缓存

### getCachedCategory

获取缓存的分类

```typescript
import { getCachedCategory } from '../services/modelIndex';

const cached = getCachedCategory('trees');
if (cached) {
  console.log('使用缓存:', cached);
}
```

**返回:**
- `ModelCategory | undefined`: 缓存的分类或 undefined

---

## 关键依赖与配置

```typescript
import { ModelCategory } from '../types/garden';
```

### 缓存机制

```typescript
const modelCache: Map<string, ModelCategory> = new Map();
```

**缓存键:** categoryId ('trees' | 'buildings' | 'rockeries')
**缓存值:** ModelCategory 对象

---

## 数据模型

### index.json 格式

每个分类目录下的 `index.json` 文件格式：

```json
{
  "name": "树木",
  "icon": "🌳",
  "models": [
    {
      "id": "2",
      "name": "松树",
      "file": "2.glb",
      "thumbnail": "2.png",
      "defaultScale": [1, 1, 1],
      "defaultY": 0
    },
    {
      "id": "3",
      "name": "柳树",
      "file": "3.glb",
      "thumbnail": "3.png",
      "defaultScale": [1, 1, 1],
      "defaultY": 0
    }
  ]
}
```

### ModelCategory 结构

```typescript
interface ModelCategory {
  id: 'trees' | 'buildings' | 'rockeries';  // 由服务层添加
  name: string;        // 从 JSON 读取
  icon: string;        // 从 JSON 读取
  models: ExternalModelDefinition[];  // 从 JSON 读取
}
```

---

## 实现细节

### loadModelCategory

```typescript
export async function loadModelCategory(
  categoryId: 'trees' | 'buildings' | 'rockeries'
): Promise<ModelCategory> {
  // 1. 检查缓存
  if (modelCache.has(categoryId)) {
    return modelCache.get(categoryId)!;
  }

  // 2. 加载 JSON
  const url = `/models/${categoryId}/index.json`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to load model category: ${categoryId}`);
  }

  const data = await response.json();

  // 3. 构造 ModelCategory (确保 id 正确)
  const category: ModelCategory = {
    id: categoryId,  // 使用传入的 categoryId
    name: data.name || categoryId,
    icon: data.icon || '📦',
    models: data.models || []
  };

  // 4. 缓存并返回
  modelCache.set(categoryId, category);
  return category;
}
```

**关键点:**
1. **缓存优先**: 先检查内存缓存
2. **fetch加载**: 使用 fetch API 加载 JSON
3. **id覆盖**: 使用传入的 categoryId，不依赖 JSON 中的 id
4. **默认值**: 提供默认的 name 和 icon

### loadAllModelCategories

```typescript
export async function loadAllModelCategories(): Promise<ModelCategory[]> {
  const categories = ['trees', 'buildings', 'rockeries'];

  const results = await Promise.all(
    categories.map((cat) =>
      loadModelCategory(cat as any).catch((err) => {
        console.error(`Failed to load category ${cat}:`, err);
        return null;  // 失败返回 null
      })
    )
  );

  // 过滤掉 null
  return results.filter((cat): cat is ModelCategory => cat !== null);
}
```

**关键点:**
1. **并行加载**: 使用 Promise.all 并行加载
2. **错误隔离**: 单个分类失败不影响其他分类
3. **类型过滤**: 使用类型谓词过滤 null

---

## 文件结构要求

```
public/models/
├── trees/
│   ├── index.json      # 必须
│   ├── 2.glb           # 模型文件
│   ├── 2.png           # 缩略图 (可选)
│   ├── 3.glb
│   └── 3.png
├── buildings/
│   ├── index.json
│   ├── pavilion.glb
│   └── ...
└── rockeries/
    ├── index.json
    ├── rockery1.glb
    └── ...
```

---

## 测试与质量

当前状态: **无测试**

建议添加:
- 加载成功/失败场景测试
- 缓存机制测试
- JSON 解析验证
- 错误处理测试

---

## 常见问题 (FAQ)

### Q: 如何添加新的模型分类?

1. 在 `public/models/` 创建新目录 (如 `flowers/`)
2. 创建 `index.json` 配置文件
3. 添加对应的 GLB 模型文件
4. 更新类型定义:
   ```typescript
   // types/garden.ts
   interface ExternalModelRef {
     category: 'trees' | 'buildings' | 'rockeries' | 'flowers';
     modelId: string;
   }
   ```
5. 更新 `loadAllModelCategories`:
   ```typescript
   const categories = ['trees', 'buildings', 'rockeries', 'flowers'];
   ```

### Q: index.json 缺失会怎样?
`loadModelCategory` 会抛出错误，`loadAllModelCategories` 会捕获错误并过滤掉该分类，应用仍能启动。

### Q: 如何处理模型列表更新?
开发时调用 `clearModelCache()` 清除缓存，重新加载。生产环境通常不需要动态更新。

### Q: 如何添加模型元数据?
在 `ExternalModelDefinition` 中添加字段:
```typescript
interface ExternalModelDefinition {
  // ... 现有字段
  author?: string;
  description?: string;
  tags?: string[];
}
```

然后在 `index.json` 中添加对应字段即可。

---

## 相关文件清单

| 文件 | 大小 | 说明 |
|------|------|------|
| `modelIndex.ts` | ~59行 | 模型索引服务 |

---

## 变更记录 (Changelog)

### 2026-02-24 23:36
- 初始化模块文档
