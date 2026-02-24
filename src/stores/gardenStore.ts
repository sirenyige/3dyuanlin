import { create } from 'zustand';
import { GardenElementData, ElementType, ELEMENT_TO_EXTERNAL_MAP } from '../types/garden';
import { Vector3, Euler } from 'three';

interface GardenState {
  elements: GardenElementData[];
  selectedElementId: string | null;
  selectedTool: ElementType | null;
  selectedVariant: number;
  sceneName: string;

  // 外部模型相关
  selectedExternalModel: { category: string; modelId: string } | null;

  // Actions
  addElement: (type: ElementType, variant: number, position: Vector3) => void;
  addExternalElement: (category: string, modelId: string, position: Vector3) => void;
  removeElement: (id: string) => void;
  updateElementPosition: (id: string, position: Vector3) => void;
  updateElementRotation: (id: string, rotation: Euler) => void;
  selectElement: (id: string | null) => void;
  selectTool: (tool: ElementType | null) => void;
  selectVariant: (variant: number) => void;
  selectExternalModel: (category: string | null, modelId: string | null) => void;
  setSceneName: (name: string) => void;
  loadScene: (elements: GardenElementData[], name: string) => void;
  clearScene: () => void;
}

export const useGardenStore = create<GardenState>((set) => ({
  elements: [],
  selectedElementId: null,
  selectedTool: null,
  selectedVariant: 0,
  sceneName: '未命名园林',
  selectedExternalModel: null,

  addElement: (type, variant, position) =>
    set((state) => {
      // 获取映射的外部模型配置
      const externalMap = ELEMENT_TO_EXTERNAL_MAP[type];
      const category = externalMap.category;
      const modelId = externalMap.models[variant] || externalMap.models[0];

      const newElement: GardenElementData = {
        id: crypto.randomUUID(),
        type,
        variant,
        source: 'external',  // 改为使用外部模型
        externalRef: { category, modelId },  // 添加外部模型引用
        position: position.clone(),
        rotation: new Euler(0, Math.random() * Math.PI * 2, 0),
        scale: new Vector3(1, 1, 1),
      };
      return {
        elements: [...state.elements, newElement],
        selectedElementId: newElement.id,
        selectedTool: null,
      };
    }),

  addExternalElement: (category, modelId, position) =>
    set((state) => {
      const newElement: GardenElementData = {
        id: crypto.randomUUID(),
        type: 'tree', // 使用 tree 作为默认类型
        variant: 0,
        source: 'external',
        externalRef: { category: category as any, modelId },
        position: position.clone(),
        rotation: new Euler(0, Math.random() * Math.PI * 2, 0),
        scale: new Vector3(1, 1, 1),
      };
      return {
        elements: [...state.elements, newElement],
        selectedElementId: newElement.id,
        selectedExternalModel: null,
      };
    }),

  removeElement: (id) =>
    set((state) => ({
      elements: state.elements.filter((e) => e.id !== id),
      selectedElementId: state.selectedElementId === id ? null : state.selectedElementId,
    })),

  updateElementPosition: (id, position) =>
    set((state) => ({
      elements: state.elements.map((e) =>
        e.id === id ? { ...e, position: position.clone() } : e
      ),
    })),

  updateElementRotation: (id, rotation) =>
    set((state) => ({
      elements: state.elements.map((e) =>
        e.id === id ? { ...e, rotation: rotation.clone() } : e
      ),
    })),

  selectElement: (id) =>
    set({
      selectedElementId: id,
      selectedTool: id ? null : undefined as unknown as ElementType | null,
    }),

  selectTool: (tool) =>
    set({
      selectedTool: tool,
      selectedElementId: null,
    }),

  selectVariant: (variant) =>
    set({
      selectedVariant: variant,
    }),

  selectExternalModel: (category, modelId) =>
    set({
      selectedExternalModel: category && modelId ? { category, modelId } : null,
      selectedTool: null,
      selectedElementId: null,
    }),

  setSceneName: (name) =>
    set({
      sceneName: name,
    }),

  loadScene: (elements, name) =>
    set({
      elements,
      sceneName: name,
      selectedElementId: null,
      selectedTool: null,
    }),

  clearScene: () =>
    set({
      elements: [],
      selectedElementId: null,
      selectedTool: null,
      sceneName: '未命名园林',
    }),
}));
