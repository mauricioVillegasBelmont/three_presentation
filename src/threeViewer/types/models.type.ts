import type { AnimationGraph } from "threeViewer/types";

// types/model.types.ts
export type ModelConfig = {
	version: string;
	modelId: string;
	file: string;
	animationGraph?: AnimationGraph | null;
};

export interface ModelData extends ModelConfig {
	// gltf: GLTF | null;
	// progress: number;
	isLoaded?: boolean;
}

export interface ModelStore {
	models: Record<string, ModelData>;
	// ─── REGISTRO INICIAL ──────────────────────────────────────
	setModel: (model: ModelConfig) => void;
	setModels: (models: ModelConfig[]) => void;
	getModel: (modelId: string) => ModelData | null;
	getAllModels: () => Record<string, ModelData>;
	patchModel: (modelId: string, props: Partial<ModelConfig>) => void;
	// ─── MÉTODOS HELPER ────────────────────────────────────────
	setModelLoaded: (modelId: string, status: boolean) => void;
	isModelLoaded: (modelId: string) => boolean;
	getModelAnimationGraph: (modelId: string) => AnimationGraph | null;
	getModelfile: (modelId: string) => string | null;

	// ─── LIMPIEZA ──────────────────────────────────────────────
	removeModel: (modelId: string) => void;
	clearModels: () => void;
}
