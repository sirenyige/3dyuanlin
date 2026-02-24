import { ModelCategory } from '../types/garden';

const modelCache: Map<string, ModelCategory> = new Map();

export async function loadModelCategory(
  categoryId: 'trees' | 'buildings' | 'rockeries'
): Promise<ModelCategory> {
  if (modelCache.has(categoryId)) {
    return modelCache.get(categoryId)!;
  }

  const url = `/models/${categoryId}/index.json`;
  console.log('Loading model category:', url);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to load model category: ${categoryId}, status: ${response.status}`);
  }

  const data = await response.json();
  console.log('Raw data loaded:', data);

  // 确保返回的数据包含正确的 category ID
  const category: ModelCategory = {
    id: categoryId,  // 直接使用传入的 categoryId,而不是从 JSON 中读取
    name: data.name || categoryId,
    icon: data.icon || '📦',
    models: data.models || []
  };

  console.log('Processed category:', category);
  modelCache.set(categoryId, category);
  return category;
}

export async function loadAllModelCategories(): Promise<ModelCategory[]> {
  const categories = ['trees', 'buildings', 'rockeries'];
  const results = await Promise.all(
    categories.map((cat) =>
      loadModelCategory(cat as any).catch((err) => {
        console.error(`Failed to load category ${cat}:`, err);
        return null;
      })
    )
  );
  const filteredResults = results.filter((cat): cat is ModelCategory => cat !== null);
  console.log('All loaded categories:', filteredResults);
  return filteredResults;
}

export function clearModelCache(): void {
  modelCache.clear();
}

export function getCachedCategory(categoryId: string): ModelCategory | undefined {
  return modelCache.get(categoryId);
}
