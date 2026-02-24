import { Vector3, Euler } from 'three';

export type ElementType = 'rockery' | 'tree' | 'pavilion';

// 元素来源类型
export type ModelSource = 'procedural' | 'external';

// 外部模型引用
export interface ExternalModelRef {
  category: 'trees' | 'buildings' | 'rockeries';
  modelId: string;
}

export interface GardenElementData {
  id: string;
  type: ElementType;
  variant: number;
  source: ModelSource;
  externalRef?: ExternalModelRef;
  position: Vector3;
  rotation: Euler;
  scale: Vector3;
}

export interface GardenScene {
  name: string;
  elements: GardenElementData[];
  createdAt: string;
  updatedAt: string;
}

// 外部模型定义
export interface ExternalModelDefinition {
  id: string;
  name: string;
  category: 'trees' | 'buildings' | 'rockeries';
  file: string;
  thumbnail?: string;
  defaultScale: [number, number, number];
  defaultY: number;
}

// 分类定义
export interface ModelCategory {
  id: 'trees' | 'buildings' | 'rockeries';
  name: string;
  icon: string;
  models: ExternalModelDefinition[];
}

export interface ElementDefinition {
  type: ElementType;
  name: string;
  icon: string;
  variants: number;
  variantNames: string[];
}

export const ELEMENT_DEFINITIONS: ElementDefinition[] = [
  {
    type: 'rockery',
    name: '假山',
    icon: '🪨',
    variants: 3,
    variantNames: ['层叠假山', '孤峰假山', '溶洞假山'],
  },
  {
    type: 'tree',
    name: '树木',
    icon: '🌳',
    variants: 3,
    variantNames: ['古松', '垂柳', '梧桐'],
  },
  {
    type: 'pavilion',
    name: '亭子',
    icon: '🏛️',
    variants: 3,
    variantNames: ['六角亭', '四方亭', '长廊'],
  },
];

// 程序化元素类型到外部模型的映射配置
// 当使用程序化模型时,自动映射到对应的外部 GLB 模型
export const ELEMENT_TO_EXTERNAL_MAP: Record<ElementType, {
  category: 'trees' | 'buildings' | 'rockeries';
  models: string[];  // 按 variant 索引对应的 modelId
}> = {
  rockery: {
    category: 'rockeries',
    models: ['rockery1', 'rockery2', 'stone'],  // variant 0, 1, 2
  },
  tree: {
    category: 'trees',
    models: ['2', '3', '8'],  // variant 0, 1, 2 对应树木 2, 3, 8
  },
  pavilion: {
    category: 'buildings',
    models: ['pavilion', 'bridge', 'tower'],  // variant 0, 1, 2
  },
};
