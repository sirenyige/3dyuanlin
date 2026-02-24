import { useEffect, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import { loadAllModelCategories } from '../services/modelIndex';

interface ModelPreloaderProps {
  children: React.ReactNode;
}

export function ModelPreloader({ children }: ModelPreloaderProps) {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [loadingText, setLoadingText] = useState('正在扫描模型资源...');

  useEffect(() => {
    async function preloadAllModels() {
      try {
        // 加载模型分类
        const categories = await loadAllModelCategories();

        if (categories.length === 0) {
          console.warn('未找到任何模型分类');
          setLoading(false);
          return;
        }

        const totalModels = categories.reduce((sum, cat) => sum + cat.models.length, 0);

        if (totalModels === 0) {
          console.warn('未找到任何模型文件');
          setLoading(false);
          return;
        }

        let loaded = 0;
        setLoadingText(`正在加载模型 (0/${totalModels})...`);

        // 逐个预加载模型
        for (const category of categories) {
          for (const model of category.models) {
            const modelPath = `/models/${category.id}/${model.id}.glb`;

            try {
              // 使用 useGLTF.preload 预加载
              useGLTF.preload(modelPath);

              // 更新进度
              loaded++;
              setProgress(Math.round((loaded / totalModels) * 100));
              setLoadingText(`正在加载模型 (${loaded}/${totalModels})...`);

              // 添加小延迟让用户看到进度条动画
              await new Promise((resolve) => setTimeout(resolve, 30));
            } catch (error) {
              console.error(`预加载失败: ${modelPath}`, error);
              // 即使失败也继续加载下一个
              loaded++;
              setProgress(Math.round((loaded / totalModels) * 100));
            }
          }
        }

        setLoadingText('加载完成!');
        // 短暂延迟让用户看到完成状态
        await new Promise((resolve) => setTimeout(resolve, 300));
        setLoading(false);
      } catch (error) {
        console.error('预加载过程出错:', error);
        setLoadingText('加载失败,正在启动应用...');
        await new Promise((resolve) => setTimeout(resolve, 500));
        setLoading(false);
      }
    }

    preloadAllModels();
  }, []);

  if (loading) {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#2c3e50',
          color: 'white',
          gap: '20px',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '32px', margin: '0 0 10px 0' }}>🌿 3D园林设计</h1>
          <p style={{ fontSize: '14px', color: '#bdc3c7', margin: '0 0 30px 0' }}>
            加载3D模型资源以获得流畅体验
          </p>
        </div>

        <div style={{ width: '320px' }}>
          <div
            style={{
              width: '100%',
              height: '8px',
              backgroundColor: '#34495e',
              borderRadius: '4px',
              overflow: 'hidden',
              boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.2)',
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: '100%',
                backgroundColor: '#27ae60',
                transition: 'width 0.3s ease-out',
                boxShadow: '0 0 10px rgba(39, 174, 96, 0.5)',
              }}
            />
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '12px',
            }}
          >
            <span style={{ fontSize: '12px', color: '#95a5a6' }}>{loadingText}</span>
            <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#27ae60' }}>
              {progress}%
            </span>
          </div>
        </div>

        <p style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '20px' }}>
          首次加载需要下载3D模型,请稍候...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
