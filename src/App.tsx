import { useState, useRef, ChangeEvent } from 'react';
import { Canvas3D } from './components/Canvas3D';
import { useGardenStore } from './stores/gardenStore';
import { ModelSelector } from './components/ModelSelector';
import {
  saveScene,
  loadAllScenes,
  loadScene,
  deleteScene,
  serializeScene,
  deserializeScene,
  exportSceneToFile,
  importSceneFromFile,
} from './utils/storage';

function App() {
  const [savedScenes, setSavedScenes] = useState<string[]>([]);
  const [showLoadDialog, setShowLoadDialog] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    elements,
    sceneName,
    selectedExternalModel,
    selectedElementId,
    selectExternalModel,
    setSceneName,
    loadScene: loadSceneToStore,
    clearScene,
  } = useGardenStore();

  // 保存场景
  const handleSave = () => {
    if (!sceneName.trim()) {
      alert('请先输入场景名称');
      return;
    }
    const scene = serializeScene(sceneName, elements);
    saveScene(scene);
    alert('场景已保存！');
  };

  // 显示加载对话框
  const handleShowLoad = () => {
    const scenes = loadAllScenes();
    setSavedScenes(scenes.map((s) => s.name));
    setShowLoadDialog(true);
  };

  // 加载场景
  const handleLoad = (name: string) => {
    const scene = loadScene(name);
    if (scene) {
      const elements = deserializeScene(scene);
      loadSceneToStore(elements, scene.name);
      setShowLoadDialog(false);
    }
  };

  // 删除场景
  const handleDelete = (name: string) => {
    if (confirm(`确定要删除场景 "${name}" 吗？`)) {
      deleteScene(name);
      setSavedScenes((prev) => prev.filter((n) => n !== name));
    }
  };

  // 新建场景
  const handleNew = () => {
    if (confirm('确定要新建场景吗？当前未保存的内容将丢失。')) {
      clearScene();
    }
  };

  // 导出场景
  const handleExport = () => {
    if (!sceneName.trim()) {
      alert('请先输入场景名称');
      return;
    }
    const scene = serializeScene(sceneName, elements);
    exportSceneToFile(scene);
  };

  // 导入场景
  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const scene = await importSceneFromFile(file);
        const elements = deserializeScene(scene);
        loadSceneToStore(elements, scene.name);
        alert('场景导入成功！');
      } catch (error) {
        alert('导入失败：' + (error as Error).message);
      }
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%' }}>
      {/* 左侧工具栏 */}
      <div
        style={{
          width: '280px',
          backgroundColor: '#2c3e50',
          color: 'white',
          padding: '20px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        <h1 style={{ fontSize: '20px', marginBottom: '10px' }}>🌿 3D园林设计</h1>

        {/* 场景名称输入 */}
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px' }}>
            场景名称
          </label>
          <input
            type="text"
            value={sceneName}
            onChange={(e) => setSceneName(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: '4px',
              border: 'none',
              fontSize: '14px',
            }}
            placeholder="输入场景名称"
          />
        </div>

        {/* 场景操作按钮 */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button
            onClick={handleSave}
            style={{
              flex: '1',
              padding: '8px 12px',
              backgroundColor: '#27ae60',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px',
            }}
          >
            💾 保存
          </button>
          <button
            onClick={handleShowLoad}
            style={{
              flex: '1',
              padding: '8px 12px',
              backgroundColor: '#3498db',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px',
            }}
          >
            📂 加载
          </button>
          <button
            onClick={handleNew}
            style={{
              flex: '1',
              padding: '8px 12px',
              backgroundColor: '#e74c3c',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px',
            }}
          >
            📝 新建
          </button>
          <button
            onClick={handleExport}
            style={{
              flex: '1',
              padding: '8px 12px',
              backgroundColor: '#9b59b6',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px',
            }}
          >
            ⬇️ 导出
          </button>
          <button
            onClick={handleImport}
            style={{
              flex: '1',
              padding: '8px 12px',
              backgroundColor: '#f39c12',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px',
            }}
          >
            ⬆️ 导入
          </button>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".json"
          style={{ display: 'none' }}
        />

        {/* 元素选择 */}
        <div>
          <h3 style={{ fontSize: '16px', marginBottom: '12px' }}>选择元素</h3>
          <ModelSelector
            onSelect={(category, modelId) => selectExternalModel(category, modelId)}
            selectedCategory={selectedExternalModel?.category}
            selectedModelId={selectedExternalModel?.modelId}
          />
        </div>

        {/* 使用说明 */}
        <div
          style={{
            marginTop: 'auto',
            padding: '12px',
            backgroundColor: 'rgba(255,255,255,0.1)',
            borderRadius: '6px',
            fontSize: '12px',
            lineHeight: '1.6',
          }}
        >
          <h4 style={{ marginBottom: '8px' }}>操作说明</h4>
          <ul style={{ paddingLeft: '16px' }}>
            <li>左键拖拽：旋转视角</li>
            <li>右键拖拽：平移视角</li>
            <li>滚轮：缩放</li>
            <li>选择模型后点击地面放置</li>
            <li>右键点击元素删除</li>
          </ul>
        </div>
      </div>

      {/* 3D画布区域 */}
      <div style={{ flex: 1, position: 'relative' }}>
        <Canvas3D />

        {/* 状态提示 */}
        <div
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            padding: '10px 16px',
            backgroundColor: 'rgba(0,0,0,0.7)',
            color: 'white',
            borderRadius: '6px',
            fontSize: '14px',
            pointerEvents: 'none',
          }}
        >
          {selectedExternalModel ? (
            <span>正在放置外部模型，点击地面放置</span>
          ) : selectedElementId ? (
            <span>已选中元素（右键删除）</span>
          ) : (
            <span>点击地面放置元素</span>
          )}
        </div>

        {/* 元素计数 */}
        <div
          style={{
            position: 'absolute',
            bottom: '20px',
            right: '20px',
            padding: '8px 12px',
            backgroundColor: 'rgba(0,0,0,0.7)',
            color: 'white',
            borderRadius: '6px',
            fontSize: '12px',
          }}
        >
          元素数量: {elements.length}
        </div>
      </div>

      {/* 加载对话框 */}
      {showLoadDialog && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: 'white',
              borderRadius: '8px',
              padding: '24px',
              width: '400px',
              maxHeight: '500px',
              overflow: 'auto',
            }}
          >
            <h2 style={{ marginBottom: '16px', color: '#333' }}>加载场景</h2>
            {savedScenes.length === 0 ? (
              <p style={{ color: '#666' }}>暂无保存的场景</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {savedScenes.map((name) => (
                  <div
                    key={name}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px',
                      backgroundColor: '#f5f5f5',
                      borderRadius: '4px',
                    }}
                  >
                    <span style={{ color: '#333' }}>{name}</span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleLoad(name)}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: '#3498db',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        加载
                      </button>
                      <button
                        onClick={() => handleDelete(name)}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: '#e74c3c',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        删除
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button
              onClick={() => setShowLoadDialog(false)}
              style={{
                marginTop: '16px',
                width: '100%',
                padding: '10px',
                backgroundColor: '#95a5a6',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              关闭
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
