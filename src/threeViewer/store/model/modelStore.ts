// store/modelStore.ts
import { create } from "zustand";
import * as THREE from "three";
import type { GLTF } from "three-stdlib";

import {
	cloneModel,
	getModelAnimations,
	getModelAnimationsLength,
} from "threeViewer/utils";

import type { ModelConfig, ModelData, ModelStore } from "threeViewer/types";

const DEFAULT_MODEL_DATA: Partial<ModelData> = {
	gltf: null,
	properties: {},
};

export const useModelStore = create<ModelStore>((set, get) => ({
	models: {},

	// ─── REGISTRO INICIAL ──────────────────────────────────────
	setModel: (model: ModelConfig) => {
		set((state) => {
			const existing = state.models[model.modelId];

			return {
				models: {
					...state.models,
					[model.modelId]: {
						...model,
						...DEFAULT_MODEL_DATA,
						properties: model.properties || {},
						gltf: existing?.gltf || null,
					},
				},
			};
		});
	},

	setModels: (models: ModelConfig[]) => {
		set((state) => {
			const newModels = { ...state.models };
			models.forEach((model) => {
				const existing = newModels[model.modelId];
				newModels[model.modelId] = {
					...model,
					...DEFAULT_MODEL_DATA,
					properties: model.properties || {},
					gltf: existing?.gltf || null,
				};
			});

			return {
				models: newModels,
			};
		});
	},

	getModel: (modelId: string) => {
		const model = get().models[modelId];
		if (!model) {
			console.error("[ModelStore] Model missing modelId");
			return null;
		}
		return model;
	},

	getAllModels: () => {
		return get().models;
	},

	patchModel: (modelId: string, props: Partial<ModelData>) => {
		try {
			const model = get().models[modelId];
			if (!model) throw new Error("Model missing modelId");
			if (!Object.keys(props).every((key) => Object.hasOwn(model, key)))
				throw new Error("Properties Missmatch in modelId");
			const newModel = {
				...model,
				...props,
			};

			set((state) => {
				return {
					models: {
						...state.models,
						[model.modelId]: newModel,
					},
				};
			});
		} catch (error) {
			console.error(`[ModelStore] ${(error as Error).message}`);
		}
	},

	// ─── CARGA DE DATOS 3D ────────────────────────────────────
	updateModelGLTF: (modelId: string, gltf: GLTF) => {
		set((state) => {
			const model = state.models[modelId];
			if (!model) {
				console.warn(`[ModelStore] Model ${modelId} not found for update`);
				return state;
			}

			return {
				models: {
					...state.models,
					[modelId]: {
						...model,
						gltf,
					},
				},
			};
		});
	},

	// ─── MÉTODOS HELPER ────────────────────────────────────────
	getModelGLFT: (modelId) => {
		try {
			const model = get().models[modelId];
			if (!model) throw new Error("Model missing modelId");
			if (!model.gltf) throw new Error("Model file is missing modelId");
			return model.gltf;
		} catch (error) {
			console.error(`[ModelStore] ${(error as Error).message}`);
			return null;
		}
	},

	getModelGLFTData: (modelId) => {
		try {
			const model = get().models[modelId];
			if (!model) throw new Error("Model missing modelId");
			if (!model.gltf) throw new Error("Model file is missing modelId");
			const scene = cloneModel(model.gltf);
			const animations = getModelAnimations(model.gltf);
			return {
				scene,
				animations,
			};
		} catch (error) {
			console.error(`[ModelStore] ${(error as Error).message}`);
			return {
				scene: null,
				animations: null,
			};
		}
	},

	cloneScene: (modelId) => {
		const model = get().models[modelId];
		if (!model.gltf) {
			console.warn(`[ModelStore] Cannot clone scene for ${modelId}`);
			return null;
		}

		return cloneModel(model.gltf);
	},

	getModelConfig: (modelId: string) => {
		const model = get().models[modelId];
		return model?.properties || {};
	},

	isModelLoaded: (modelId: string): boolean => {
		const model = get().models[modelId];
		return !!model.gltf;
	},

	getModelCapabilities: (modelId: string) => {
		const model = get().models[modelId];
		if (!model) {
			return {
				hasAnimations: false,
				hasLocomotion: false,
				hasTimeline: false,
				hasInteractions: false,
				isStatic: false,
			};
		}

		const hasAnim = model.gltf
			? getModelAnimationsLength(model.gltf) > 0
			: false;
		// const hasAnim = model.animations.length > 0;
		const graph = model.properties?.animationGraph;
		const hasLocom = graph
			? Object.values(graph.states || {}).some(
					(state: any) => state.locomotion?.enabled !== false,
				)
			: false;

		return {
			hasAnimations: hasAnim,
			hasLocomotion: hasLocom,
			hasTimeline: false,
			hasInteractions: false,
			isStatic: !hasAnim && !hasLocom,
		};
	},

	// ─── LIMPIEZA ──────────────────────────────────────────────
	removeModel: (modelId: string) => {
		set((state) => {
			const newModels = { ...state.models };
			delete newModels[modelId];
			return { models: newModels };
		});
	},

	clearModels: () => set({ models: {} }),
}));
