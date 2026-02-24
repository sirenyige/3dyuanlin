[根目录](../../CLAUDE.md) > **src** > **hooks**

# hooks 模块

## 模块职责

自定义 React Hooks。提供可复用的钩子函数，用于外部GLB模型加载和管理。

---

## 入口与启动

| 文件 | 职责 | 关键导出 |
|------|------|---------|
| `useExternalModel.ts` | 外部模型加载 Hook | `useExternalModel`, `preloadExternalModel` |

---

## 对外接口

### useExternalModel

加载并返回外部GLB模型

```typescript
import { useExternalModel } from '../hooks/useExternalModel';

function MyComponent() {
  const model = useExternalModel('trees', '2');

  return (
    <primitive object={model} />
  );
}
```

**参数:**
- `category`: 模型分类 ('trees' | 'buildings' | 'rockeries')
- `modelId`: 模型ID

**返回:**
- `THREE.Group`: 克隆的模型场景

**特性:**
- 使用 `useGLTF` 从 `/models/{category}/{modelId}.glb` 加载
- 自动克隆模型避免共享状态
- 自动启用阴影 (castShadow, receiveShadow)

### preloadExternalModel

预加载外部模型

```typescript
import { preloadExternalModel } from '../hooks/useExternalModel';

// 在应用启动时预加载
preloadExternalModel('trees', '2');
preloadExternalModel('buildings', 'pavilion');
```

**用途:**
- 在 ModelPreloader 中批量预加载所有模型
- 提前缓存模型，避免首次使用时的加载延迟

---

## 关键依赖与配置

```typescript
import { useGLTF } from '@react-three/drei';
import { useMemo } from 'react';
import { Group } from 'three';
```

### 模型路径规则

```
模型文件位置: /public/models/{category}/{modelId}.glb
访问路径: /models/{category}/{modelId}.glb
```

---

## 实现细节

### useExternalModel

```typescript
export function useExternalModel(category: string, modelId: string): Group {
  const modelPath = `/models/${category}/${modelId}.glb`;
  const { scene } = useGLTF(modelPath);

  // 克隆场景以避免共享状态
  const model = useMemo(() => {
    const clone = scene.clone();
    // 启用阴影
    clone.traverse((child) => {
      if ((child as any).isMesh) {
        (child as any).castShadow = true;
        (child as any).receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  return model;
}
```

**关键点:**
1. **路径构建**: 根据分类和ID构建模型路径
2. **模型加载**: 使用 `useGLTF` 加载GLB文件
3. **克隆处理**: 使用 `useMemo` 克隆模型，避免多个元素共享同一模型实例
4. **阴影启用**: 遍历模型所有子网格，启用投射和接收阴影

### preloadExternalModel

```typescript
export function preloadExternalModel(category: string, modelId: string): void {
  useGLTF.preload(`/models/${category}/${modelId}.glb`);
}
```

**关键点:**
- 使用 `useGLTF.preload` 预加载模型到缓存
- 在 ModelPreloader 中批量调用

---

## 使用示例

### 在组件中使用

```typescript
import { useExternalModel } from '../hooks/useExternalModel';
import { Suspense } from 'react';

function TreeElement({ category, modelId }) {
  const model = useExternalModel(category, modelId);

  return (
    <primitive object={model} position={[0, 0, 0]} />
  );
}

// 使用时需要 Suspense 包装
function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <TreeElement category="trees" modelId="2" />
    </Suspense>
  );
}
```

### 预加载所有模型

```typescript
import { preloadExternalModel } from '../hooks/useExternalModel';
import { loadAllModelCategories } from '../services/modelIndex';

async function preloadAllModels() {
  const categories = await loadAllModelCategories();

  for (const category of categories) {
    for (const model of category.models) {
      preloadExternalModel(category.id, model.id);
    }
  }
}
```

---

## 测试与质量

当前状态: **无测试**

建议添加:
- Hook 返回值类型测试
- 模型克隆逻辑测试
- 阴影属性验证

---

## 常见问题 (FAQ)

### Q: 为什么需要克隆模型?
如果多个元素直接使用同一个模型实例，它们会共享状态（位置、旋转等）。克隆确保每个元素有独立的模型实例。

### Q: 如何修改模型默认缩放?
在使用 `useExternalModel` 后，在组件中调整:
```typescript
const model = useExternalModel('trees', '2');
model.scale.set(2, 2, 2);  // 放大2倍
```

或在 ExternalModel 组件中通过 `data.scale` 控制。

### Q: 如何处理模型加载失败?
使用 Suspense 的错误边界:
```typescript
import { ErrorBoundary } from 'react-error-boundary';

<ErrorBoundary fallback={<div>模型加载失败</div>}>
  <Suspense fallback={<LoadingSpinner />}>
    <ExternalModel data={data} />
  </Suspense>
</ErrorBoundary>
```

### Q: 如何添加模型加载进度?
使用GLTFLoader的回调:
```typescript
import { useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

const { scene } = useLoader(GLTFLoader, modelPath, (loader) => {
  loader.manager.onProgress = (url, loaded, total) => {
    console.log(`Loading: ${loaded}/${total}`);
  };
});
```

---

## 相关文件清单

| 文件 | 大小 | 说明 |
|------|------|------|
| `useExternalModel.ts` | ~29行 | 外部模型加载 Hook |

---

## 变更记录 (Changelog)

### 2026-02-24 23:36
- 初始化模块文档
