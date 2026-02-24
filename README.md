# 3D 园林展示

> 基于 React + Three.js 的交互式3D园林设计工具

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18-blue?logo=react)](https://reactjs.org/)
[![Three.js](https://img.shields.io/badge/Three.js-latest-green?logo=three.js)](https://threejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)

## 📖 项目简介

3D 园林展示是一个浏览器端的园林设计工具,让用户可以直观地在 3D 场景中布置假山、树木、亭子等传统园林元素。支持场景保存、加载、导入和导出功能。

![3D园林展示预览图](./preview.png)

## ✨ 核心特性

### 🎨 双模型源支持
- **程序化模型**: 使用 Three.js 几何体程序化生成,支持实例化渲染优化
- **外部 GLB 模型**: 加载高质量的外部 3D 模型文件

### 🌲 丰富的园林元素
- **假山**: 层叠假山、孤峰假山、溶洞假山
- **树木**: 古松、垂柳、梧桐(程序化) + 多种高质量 GLB 树木模型
- **亭子**: 六角亭、四方亭、长廊

### 🖱️ 直观的交互操作
- **左键拖拽**: 旋转视角
- **右键拖拽**: 平移视角
- **滚轮**: 缩放视角
- **点击地面**: 放置选中元素
- **右键点击元素**: 删除元素
- **点击元素**: 选中元素(显示高亮框)

### 💾 完整的场景管理
- **保存**: 存储到 LocalStorage
- **加载**: 从 LocalStorage 读取场景列表
- **导出**: 下载为 JSON 文件
- **导入**: 从 JSON 文件加载
- **新建**: 清空当前场景

### ⚡ 性能优化
- 模型预加载机制
- 树木实例化渲染(Instanced Rendering)
- 模型缓存策略

## 🛠️ 技术栈

- **框架**: React 18 + TypeScript 5
- **构建工具**: Vite 5
- **3D 渲染**: Three.js + React Three Fiber
- **3D 辅助**: React Three Drei
- **状态管理**: Zustand
- **样式**: CSS Modules

## 📦 安装与运行

### 环境要求
- Node.js >= 16.0.0
- npm >= 8.0.0

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:5173

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 📁 项目结构

```
3dyuanlin/
├── public/
│   └── models/              # 外部 GLB 模型文件
│       ├── buildings/       # 建筑模型
│       ├── rockeries/       # 假山模型
│       └── trees/          # 树木模型
├── src/
│   ├── components/         # React 组件
│   │   ├── Canvas3D.tsx   # 3D 画布容器
│   │   ├── Scene.tsx      # 场景管理
│   │   ├── GardenElement.tsx    # 元素渲染
│   │   ├── ExternalModel.tsx    # 外部模型加载
│   │   ├── ModelPreloader.tsx   # 模型预加载
│   │   ├── ModelSelector.tsx    # 模型选择器
│   │   └── TreeInstanced.tsx    # 树木实例化渲染
│   ├── models/            # 程序化 3D 模型生成
│   │   ├── Rockery.ts     # 假山模型
│   │   ├── Tree.ts        # 树木模型
│   │   └── Pavilion.ts    # 亭子模型
│   ├── stores/            # 状态管理
│   │   └── gardenStore.ts # Zustand 状态管理
│   ├── types/             # TypeScript 类型定义
│   │   └── garden.ts
│   ├── hooks/             # 自定义 Hooks
│   │   └── useExternalModel.ts
│   ├── services/          # 服务层
│   │   └── modelIndex.ts  # 模型索引服务
│   ├── utils/             # 工具函数
│   │   └── storage.ts     # LocalStorage 工具
│   ├── App.tsx            # 主应用组件
│   ├── main.tsx           # React 入口
│   └── index.css          # 全局样式
├── CLAUDE.md              # AI 上下文文档
└── README.md              # 本文档
```

## 🎯 使用指南

### 基本操作流程

1. **选择元素类型**: 在左侧工具栏选择假山、树木或亭子
2. **选择样式变体**: 根据选择的类型,选择具体的样式
3. **放置元素**: 在 3D 场景中点击地面放置元素
4. **调整视角**: 使用鼠标拖拽旋转、平移、缩放视角
5. **管理场景**: 使用保存/加载/导入/导出功能管理场景

### 场景管理

- **保存场景**: 点击"保存场景"按钮,输入场景名称
- **加载场景**: 点击"加载场景"按钮,从列表中选择
- **导出场景**: 点击"导出场景"按钮,下载 JSON 文件
- **导入场景**: 点击"导入场景"按钮,选择 JSON 文件
- **新建场景**: 点击"新建场景"按钮,清空当前场景

## 🔧 开发指南

### 添加新的元素类型

1. 在 `src/types/garden.ts` 中扩展 `ElementType` 和 `ELEMENT_DEFINITIONS`
2. 在 `src/models/` 中创建新的模型生成器
3. 在 `src/components/GardenElement.tsx` 中添加渲染逻辑
4. 更新 `src/stores/gardenStore.ts` 中的状态管理

### 添加新的外部模型

1. 将 GLB 模型文件放入 `public/models/` 对应目录
2. 更新对应的 `index.json` 文件
3. 模型会自动被 `ModelSelector` 识别和加载

### 自定义样式

- 全局样式: 修改 `src/index.css`
- 组件样式: 在组件内使用 React `style` 属性

## 📊 性能优化建议

1. **使用程序化模型**: 对于需要大量重复的元素(如树木),使用程序化模型 + 实例化渲染
2. **模型压缩**: 使用 glTF Pipeline 压缩 GLB 模型文件
3. **懒加载**: 对于不常用的模型,实现按需加载
4. **LOD**: 实现细节层次(Level of Detail)优化远处物体渲染

## 🐛 已知问题

- [ ] 缺少单元测试
- [ ] 缺少错误边界处理
- [ ] 缺少自动保存功能
- [ ] 缺少撤销/重做功能
- [ ] 部分大模型文件超过 50MB

## 🗺️ 开发计划

- [ ] 添加更多园林元素(桥梁、水景、石径等)
- [ ] 实现元素编辑功能(移动、旋转、缩放)
- [ ] 添加材质和颜色自定义
- [ ] 实现昼夜光照系统
- [ ] 添加碰撞检测
- [ ] 支持多人协作
- [ ] 导出为图片或视频

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request!

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 提交 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 🙏 致谢

- [Three.js](https://threejs.org/) - 强大的 3D 渲染库
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) - React 的 Three.js 渲染器
- [Zustand](https://zustand-demo.pmnd.rs/) - 轻量级状态管理

## 📮 联系方式

项目地址: [https://github.com/sirenyige/3dyuanlin](https://github.com/sirenyige/3dyuanlin)

---

⭐ 如果这个项目对你有帮助,请给一个 Star!
