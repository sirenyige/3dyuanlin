# 3D园林展示 - 项目文档

> 基于 React + TypeScript + Three.js 的交互式3D园林设计工具

---

## 项目愿景

打造一个浏览器端的3D园林设计工具，让用户可以直观地布置假山、树木、亭子等传统园林元素，支持场景保存、加载和导出功能。

---

## 架构总览

```
┌─────────────────────────────────────────────────────────────┐
│                         App.tsx                              │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                    左侧工具栏 (UI)                      │  │
│  │  - 场景管理 (保存/加载/新建/导出/导入)                  │  │
│  │  - 元素选择 (假山/树木/亭子)                           │  │
│  │  - 样式变体选择                                       │  │
│  └───────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                    右侧3D画布                           │  │
│  │              Canvas3D → Scene → GardenElement          │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────┴─────────┐
                    ▼                   ▼
            ┌──────────────┐    ┌──────────────┐
            │  gardenStore │    │   storage    │
            │  (Zustand)   │    │(LocalStorage)│
            └──────────────┘    └──────────────┘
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

    B --> B1["Canvas3D.tsx<br/>3D画布容器"]
    B --> B2["Scene.tsx<br/>场景管理"]
    B --> B3["GardenElement.tsx<br/>元素渲染"]

    C --> C1["Rockery.ts<br/>假山模型"]
    C --> C2["Tree.ts<br/>树木模型"]
    C --> C3["Pavilion.ts<br/>亭子模型"]

    D --> D1["gardenStore.ts<br/>状态管理"]

    E --> E1["garden.ts<br/>类型定义"]

    F --> F1["storage.ts<br/>存储工具"]

    click B1 "./src/components/CLAUDE.md" "查看 components 模块文档"
    click B2 "./src/components/CLAUDE.md" "查看 components 模块文档"
    click B3 "./src/components/CLAUDE.md" "查看 components 模块文档"
    click C1 "./src/models/CLAUDE.md" "查看 models 模块文档"
    click C2 "./src/models/CLAUDE.md" "查看 models 模块文档"
    click C3 "./src/models/CLAUDE.md" "查看 models 模块文档"
    click D1 "./src/stores/CLAUDE.md" "查看 stores 模块文档"
    click E1 "./src/types/CLAUDE.md" "查看 types 模块文档"
    click F1 "./src/utils/CLAUDE.md" "查看 utils 模块文档"
```

---

## 模块索引

| 模块路径 | 职责 | 主要文件 |
|---------|------|---------|
| `src/components/` | React组件 - 3D渲染与UI | Canvas3D.tsx, Scene.tsx, GardenElement.tsx |
| `src/models/` | 程序化3D模型生成 | Rockery.ts, Tree.ts, Pavilion.ts |
| `src/stores/` | 全局状态管理 | gardenStore.ts (Zustand) |
| `src/types/` | TypeScript类型定义 | garden.ts |
| `src/utils/` | 工具函数 | storage.ts |

---

## 技术栈

- **框架**: React 18 + TypeScript 5
- **构建工具**: Vite 5
- **3D渲染**: Three.js + React Three Fiber (@react-three/fiber)
- **3D辅助**: React Three Drei (@react-three/drei)
- **状态管理**: Zustand
- **样式**: CSS Modules (原生CSS)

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

### 1. 元素类型 (3类 x 3种样式)

| 类型 | 样式变体 | 说明 |
|------|---------|------|
| **假山** | 层叠假山、孤峰假山、溶洞假山 | 程序化生成的石块组合 |
| **树木** | 古松、垂柳、梧桐 | 不同形态特征的树种 |
| **亭子** | 六角亭、四方亭、长廊 | 传统中式建筑结构 |

### 2. 交互操作

- **左键拖拽**: 旋转视角 (OrbitControls)
- **右键拖拽**: 平移视角
- **滚轮**: 缩放
- **点击地面**: 放置选中元素
- **右键点击元素**: 删除元素
- **点击元素**: 选中元素 (显示高亮框)

### 3. 场景管理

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
└── src/
    ├── main.tsx            # React入口
    ├── App.tsx             # 主应用组件
    ├── index.css           # 全局样式
    ├── components/         # React组件
    │   ├── Canvas3D.tsx
    │   ├── Scene.tsx
    │   └── GardenElement.tsx
    ├── models/             # 3D模型生成
    │   ├── Rockery.ts
    │   ├── Tree.ts
    │   └── Pavilion.ts
    ├── stores/             # 状态管理
    │   └── gardenStore.ts
    ├── types/              # 类型定义
    │   └── garden.ts
    └── utils/              # 工具函数
        └── storage.ts
```

---

## 编码规范

### 文件命名
- 组件: PascalCase (如 `Canvas3D.tsx`)
- 工具/模型: camelCase (如 `gardenStore.ts`)
- 类型定义: 与模块同名 (如 `garden.ts`)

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

2. 在 `src/models/` 创建模型生成器:
   - 参考现有模型文件结构
   - 导出 `createXxx(variant: number): THREE.Group` 函数

3. 在 `src/components/GardenElement.tsx` 中:
   - 在 `useMemo` 的 switch 中添加新 case

### 修改场景行为

- 场景状态在 `src/stores/gardenStore.ts` 中管理
- 3D场景渲染在 `src/components/Scene.tsx` 中
- 元素交互在 `src/components/GardenElement.tsx` 中

### 调整UI布局

- 主UI在 `src/App.tsx` 的左侧工具栏区域
- 全局样式在 `src/index.css`
- 组件内联样式使用 React style 属性

---

## 变更记录 (Changelog)

### 2026-02-24
- 初始化 AI 上下文文档
- 创建根级 CLAUDE.md
- 扫描并索引全部源码文件

---

*本文档由 AI 自动生成，用于项目上下文管理*
