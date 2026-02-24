# 外部 3D 模型目录

此目录用于存放外部 GLB 格式的 3D 模型文件。

## 目录结构

```
models/
├── trees/           # 树木模型
│   ├── index.json   # 分类元数据
│   ├── pine.glb
│   ├── willow.glb
│   └── maple.glb
├── buildings/       # 建筑模型
│   ├── index.json
│   ├── pavilion.glb
│   ├── bridge.glb
│   └── tower.glb
└── rockeries/       # 假山模型
    ├── index.json
    ├── rockery1.glb
    ├── rockery2.glb
    └── stone.glb
```

## 添加新模型

1. 将 GLB 文件放入对应的分类目录
2. 编辑该目录下的 `index.json` 文件，添加模型信息
3. 刷新浏览器即可看到新模型

## index.json 格式

```json
{
  "category": "trees",
  "name": "树木",
  "icon": "🌳",
  "models": [
    {
      "id": "pine",
      "name": "古松",
      "file": "pine.glb",
      "thumbnail": "pine-thumb.png",
      "defaultScale": [1, 1, 1],
      "defaultY": 0
    }
  ]
}
```

## 获取 GLB 模型

你可以从以下网站下载免费的 GLB 模型：

- [Sketchfab](https://sketchfab.com) - 搜索 "free" 和 "glb" 标签
- [Poly Haven](https://polyhaven.com) - 免费 CC0 资源
- [Google Poly](https://poly.google.com) - Google 3D 模型库

## 注意事项

1. 文件格式必须是 `.glb`（二进制 GLTF）
2. 建议单个模型文件大小不超过 5MB
3. 模型原点应位于底部中心，以便正确放置在地面上
4. 建议使用 PBR 材质以获得最佳渲染效果
