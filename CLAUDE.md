# 3D园林展示 - 项目文档

> 基于 React + TypeScript + Three.js 的交互式3D园林设计工具

---

## 项目愿景

打造一个浏览器端的3D园林设计工具，让用户可以直观地布置假山、树木、亭子等传统园林元素，支持场景保存、加载和导出功能。支持程序化模型和外部GLB模型两种渲染方式，并提供模型预加载优化。

---

## 架构总览

```
+-------------------------------------------------------------+
|                         App.tsx                              |
|  +-------------------------------------------------------+  |
|  |                    左侧工具栏 (UI)                      |  |
|  |  - 场景管理 (保存/加载/新建/导出/导入)                  |  |
|  |  - 模型选择器 (ModelSelector)                          |  |
|  |  - 分类切换 (树木/建筑/假山)                           |  |
|  +-------------------------------------------------------+  |
|  +-------------------------------------------------------+  |
|  |                    右侧3D画布                           |  |
|  |         ModelPreloader -> Canvas3D -> Scene            |  |
|  |                          |                             |  |
|  |           +--------------+--------------+              |  |
|  |           |              |              |              |  |
|  |     GardenElement  ExternalModel  TreeInstanced        |  |
|  +-------------------------------------------------------+  |
+-------------------------------------------------------------+
                              |
                    +---------+---------+
                    |                   |
            +--------------+    +--------------+
            |  gardenStore |    |   storage    |
            |  (Zustand)   |    |(LocalStorage)|
            +--------------+    +--------------+
                    |
            +--------------+
            | modelIndex   |
            | (模型索引)    |
            +--------------+
```

---

## 模块结构图

```mermaid
graph TD
    A["(根) 3D园林展示"] --> B["src/components"]
    A --> C["src/models"]
    A --> D["src/stores"]
    A --> E["src/types"]
    A --> F["src/utils"]
    A --> G["src/hooks"]
    A --> H["src/services"]

    B --> B1["Canvas3D.tsx<br/>3D画布容器"]
    B --> B2["Scene.tsx<br/>场景管理"]
    B --> B3["GardenElement.tsx<br/>程序化模型渲染"]
    B --> B4["ExternalModel.tsx<br/>外部模型渲染"]
    B --> B5["ModelSelector.tsx<br/>模型选择器"]
    B --> B6["ModelPreloader.tsx<br/>模型预加载"]
    B --> B7["TreeInstanced.tsx<br/>树木实例化"]

    C --> C1["Rockery.ts<br/>假山模型"]
    C --> C2["Tree.ts<br/>树木模型"]
    C --> C3["Pavilion.ts<br/>亭子模型"]

    D --> D1["gardenStore.ts<br/>状态管理"]

    E --> E1["garden.ts<br/>类型定义"]

    F --> F1["storage.ts<br/>存储工具"]

    G --> G1["useExternalModel.ts<br/>外部模型Hook"]

    H --> H1["modelIndex.ts<br/>模型索引服务"]

    click B "./src/components/CLAUDE.md" "查看 components 模块文档"
    click C "./src/models/CLAUDE.md" "查看 models 模块文档"
    click D "./src/stores/CLAUDE.md" "查看 stores 模块文档"
    click E "./src/types/CLAUDE.md" "查看 types 模块文档"
    click F "./src/utils/CLAUDE.md" "查看 utils 模块文档"
    click G "./src/hooks/CLAUDE.md" "查看 hooks 模块文档"
    click H "./src/services/CLAUDE.md" "查看 services 模块文档"
```

---

## 模块索引

| 模块路径 | 职责 | 主要文件 |
|---------|------|---------|
| `src/components/` | React组件 - 3D渲染与UI | Canvas3D.tsx, Scene.tsx, GardenElement.tsx, ExternalModel.tsx, ModelSelector.tsx, ModelPreloader.tsx, TreeInstanced.tsx |
| `src/models/` | 程序化3D模型生成 | Rockery.ts, Tree.ts, Pavilion.ts |
| `src/stores/` | 全局状态管理 | gardenStore.ts (Zustand) |
| `src/types/` | TypeScript类型定义 | garden.ts |
| `src/utils/` | 工具函数 | storage.ts |
| `src/hooks/` | 自定义React Hooks | useExternalModel.ts |
| `src/services/` | 服务层 | modelIndex.ts |

---

## 技术栈

- **框架**: React 18 + TypeScript 5
- **构建工具**: Vite 5
- **3D渲染**: Three.js + React Three Fiber (@react-three/fiber)
- **3D辅助**: React Three Drei (@react-three/drei)
- **状态管理**: Zustand
- **样式**: 原生CSS (内联样式)
- **模型格式**: GLB (GL Transmission Format Binary)

---

## 运行与开发

```bash
# 安装依赖
npm install

# 开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

---

## 核心功能

### 1. 双模型源支持

| 来源 | 说明 | 使用场景 |
|------|------|---------|
| **程序化模型** | 使用Three.js几何体组合生成 | 树木实例化渲染优化 |
| **外部GLB模型** | 从 `/public/models/` 加载 | 高质量模型展示 |

### 2. 元素类型映射

程序化元素类型自动映射到外部GLB模型：

| 类型 | 样式变体 | 对应外部模型 |
|------|---------|-------------|
| **假山** | 层叠/孤峰/溶洞 | rockery1, rockery2, stone |
| **树木** | 古松/垂柳/梧桐 | trees/2, trees/3, trees/8 |
| **亭子** | 六角/四方/长廊 | pavilion, bridge, tower |

### 3. 性能优化

- **模型预加载**: 启动时预加载所有GLB模型
- **实例化渲染**: 程序化树木使用 InstancedMesh
- **模型缓存**: 模型索引使用内存缓存
- **Suspense加载**: 外部模型异步加载带占位符

### 4. 交互操作

- **左键拖拽**: 旋转视角 (OrbitControls)
- **右键拖拽**: 平移视角
- **滚轮**: 缩放
- **点击地面**: 放置选中元素
- **右键点击元素**: 删除元素
- **点击元素**: 选中元素 (显示高亮框)

### 5. 场景管理

- **保存**: 存储到 LocalStorage
- **加载**: 从 LocalStorage 读取场景列表
- **导出**: 下载为 JSON 文件
- **导入**: 从 JSON 文件加载
- **新建**: 清空当前场景

---

## 项目结构

```
3dyuanlin/
├── index.html              # 入口HTML
├── package.json            # 依赖与脚本
├── tsconfig.json           # TypeScript配置
├── tsconfig.node.json      # Node类型配置
├── vite.config.ts          # Vite配置
├── CLAUDE.md               # 本文档
├── .claude/
│   ├── index.json          # 扫描索引
│   └── settings.local.json # 本地设置
├── .zcf/plan/current/      # 执行计划
│   └── 3D园林展示功能.md
├── public/
│   └── models/             # 外部GLB模型目录
│       ├── trees/          # 树木模型
│       │   ├── index.json
│       │   └── *.glb
│       ├── buildings/      # 建筑模型
│       │   ├── index.json
│       │   └── *.glb
│       └── rockeries/      # 假山模型
│           ├── index.json
│           └── *.glb
└── src/
    ├── main.tsx            # React入口
    ├── App.tsx             # 主应用组件
    ├── index.css           # 全局样式
    ├── components/         # React组件
    │   ├── Canvas3D.tsx
    │   ├── Scene.tsx
    │   ├── GardenElement.tsx
    │   ├── ExternalModel.tsx
    │   ├── ModelSelector.tsx
    │   ├── ModelPreloader.tsx
    │   └── TreeInstanced.tsx
    ├── models/             # 3D模型生成
    │   ├── Rockery.ts
    │   ├── Tree.ts
    │   └── Pavilion.ts
    ├── stores/             # 状态管理
    │   └── gardenStore.ts
    ├── types/              # 类型定义
    │   └── garden.ts
    ├── utils/              # 工具函数
    │   └── storage.ts
    ├── hooks/              # 自定义Hooks
    │   └── useExternalModel.ts
    └── services/           # 服务层
        └── modelIndex.ts
```

---

## 编码规范

### 文件命名
- 组件: PascalCase (如 `Canvas3D.tsx`)
- 工具/模型: camelCase (如 `gardenStore.ts`)
- 类型定义: 与模块同名 (如 `garden.ts`)
- Hooks: use前缀 (如 `useExternalModel.ts`)

### 导入顺序
1. React/框架导入
2. 第三方库导入
3. 本地类型导入
4. 本地组件/工具导入

### 类型安全
- 所有函数参数和返回值必须标注类型
- 使用接口 (interface) 定义数据结构
- 避免使用 `any` 类型

---

## AI 使用指引

### 添加新元素类型

1. 在 `src/types/garden.ts` 中:
   - 扩展 `ElementType` 联合类型
   - 在 `ELEMENT_DEFINITIONS` 中添加定义
   - 在 `ELEMENT_TO_EXTERNAL_MAP` 中添加映射

2. 在 `src/models/` 创建模型生成器:
   - 参考现有模型文件结构
   - 导出 `createXxx(variant: number): THREE.Group` 函数

3. 在 `src/components/GardenElement.tsx` 中:
   - 在 `useMemo` 的 switch 中添加新 case

4. 添加外部GLB模型:
   - 将模型文件放入 `public/models/<category>/`
   - 更新对应分类的 `index.json`

### 修改场景行为

- 场景状态在 `src/stores/gardenStore.ts` 中管理
- 3D场景渲染在 `src/components/Scene.tsx` 中
- 元素交互在 `src/components/GardenElement.tsx` 中
- 外部模型加载在 `src/hooks/useExternalModel.ts` 中

### 调整UI布局

- 主UI在 `src/App.tsx` 的左侧工具栏区域
- 模型选择器在 `src/components/ModelSelector.tsx`
- 全局样式在 `src/index.css`
- 组件内联样式使用 React style 属性

### 模型管理

- 模型索引服务: `src/services/modelIndex.ts`
- 模型分类配置: `public/models/*/index.json`
- 预加载逻辑: `src/components/ModelPreloader.tsx`

---

## 变更记录 (Changelog)

### 2026-02-24 23:36
- 完整扫描项目结构
- 更新架构图和模块索引
- 新增 hooks 和 services 模块文档
- 添加外部模型支持说明
- 添加性能优化特性文档

### 2026-02-24
- 初始化 AI 上下文文档
- 创建根级 CLAUDE.md
- 扫描并索引全部源码文件

---

*本文档由 AI 自动生成，用于项目上下文管理*
