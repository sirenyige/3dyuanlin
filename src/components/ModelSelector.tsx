import { useState, useEffect } from 'react';
import { loadAllModelCategories } from '../services/modelIndex';
import { ModelCategory, ExternalModelDefinition } from '../types/garden';

interface ModelSelectorProps {
  onSelect: (category: string, modelId: string) => void;
  selectedCategory?: string | null;
  selectedModelId?: string | null;
}

export function ModelSelector({
  onSelect,
  selectedCategory,
  selectedModelId,
}: ModelSelectorProps) {
  const [categories, setCategories] = useState<ModelCategory[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('trees');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAllModelCategories()
      .then((cats) => {
        setCategories(cats);
        setLoading(false);
        // 如果有可用分类，设置第一个为活动分类
        if (cats.length > 0 && !cats.find((c) => c.id === activeCategory)) {
          setActiveCategory(cats[0].id);
        }
      })
      .catch(() => {
        setError('加载模型列表失败');
        setLoading(false);
      });
  }, []);

  const handleModelSelect = (model: ExternalModelDefinition, category: string) => {
    console.log('Model selected:', { category, model });
    onSelect(category, model.id);
  };

  if (loading) {
    return (
      <div style={{ color: '#aaa', textAlign: 'center', padding: '20px' }}>
        加载模型列表...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ color: '#e74c3c', textAlign: 'center', padding: '20px' }}>
        {error}
        <p style={{ fontSize: '12px', marginTop: '8px' }}>
          请确保 public/models/ 目录存在且包含模型文件
        </p>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div style={{ color: '#aaa', textAlign: 'center', padding: '20px' }}>
        暂无可用模型
        <p style={{ fontSize: '12px', marginTop: '8px' }}>
          请将 GLB 模型文件放入 public/models/ 目录
        </p>
      </div>
    );
  }

  const activeCat = categories.find((c) => c.id === activeCategory);

  // 调试信息
  console.log('ModelSelector state:', {
    categories: categories.map(c => ({ id: c.id, name: c.name })),
    activeCategory,
    activeCat: activeCat ? { id: activeCat.id, name: activeCat.name } : null
  });

  const currentCategoryId = activeCategory;
  const currentModels = activeCat?.models || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* 分类标签 */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            style={{
              padding: '8px 12px',
              backgroundColor:
                activeCategory === cat.id ? '#e74c3c' : '#34495e',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px',
              transition: 'background-color 0.2s',
            }}
          >
            <span>{cat.icon}</span> {cat.name}
          </button>
        ))}
      </div>

          {currentModels.length > 0 ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '8px',
          }}
        >
          {currentModels.map((model) => {
            const isSelected =
              selectedCategory === currentCategoryId && selectedModelId === model.id;
            const categoryId = currentCategoryId;
            return (
              <button
                key={`${categoryId}-${model.id}`}
                onClick={() => handleModelSelect(model, categoryId)}
                style={{
                  padding: '12px',
                  backgroundColor: isSelected ? '#27ae60' : '#34495e',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'background-color 0.2s',
                }}
              >
                {model.thumbnail ? (
                  <img
                    src={`/models/${categoryId}/${model.thumbnail}`}
                    alt={model.name}
                    style={{
                      width: '64px',
                      height: '64px',
                      objectFit: 'cover',
                      borderRadius: '4px',
                      backgroundColor: '#2c3e50',
                    }}
                    onError={(e) => {
                      console.error(`Failed to load thumbnail:`, {
                        src: `/models/${categoryId}/${model.thumbnail}`,
                        model: model
                      });
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                    onLoad={(e) => {
                      console.log(`Thumbnail loaded:`, model.thumbnail);
                    }}
                  />
                ) : null}
                <span
                  style={{
                    fontSize: '12px',
                    color: 'white',
                    textAlign: 'center',
                  }}
                >
                  {model.name}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div style={{ color: '#aaa', textAlign: 'center', padding: '20px' }}>
          该分类下暂无模型
        </div>
      )}
    </div>
  );
}
