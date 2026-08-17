// store/modelStore.ts
import { create } from "zustand";

import type {
	AnimationGraph,
	ModelConfig,
	ModelData,
	ModelStore,
} from "threeViewer/types";

const DEFAULT_MODEL_DATA: Partial<ModelData> = {
	// gltf: null,
	animationGraph: null,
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
						animationGraph: model.animationGraph || null,
						isLoaded: existing?.isLoaded || false,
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
					animationGraph: model.animationGraph || ({} as AnimationGraph),
					isLoaded: existing?.isLoaded || false,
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

	getModelAnimationGraph: (modelId: string) => {
		const model = get().models[modelId];
		return model?.animationGraph || null;
	},

	getModelfile: (modelId: string) => {
		const model = get().models[modelId];
		return model.file || null;
	},

	setModelLoaded: (modelId, status) => {
		try {
			const model = get().models[modelId];
			if (!model) throw new Error("Model missing modelId");
			const newModel = {
				...model,
				isLoaded: status,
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

	isModelLoaded: (modelId: string): boolean => {
		const model = get().models[modelId];
		return model.isLoaded || false;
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
