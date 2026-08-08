// types/model.types.ts
import type { GLTF } from "three-stdlib";
import * as THREE from "three";

export type ModelConfig = {
	version: string;
	modelId: string;
	file: string;
	properties: Record<string, any>;
};

export interface ModelData extends ModelConfig {
	gltf: GLTF | null;
	// progress: number;
	// isLoaded?: boolean;
}

export interface ModelStore {
	models: Record<string, ModelData>;
	// ─── REGISTRO INICIAL ──────────────────────────────────────
	setModel: (model: ModelConfig) => void;
	setModels: (models: ModelConfig[]) => void;
	getModel: (modelId: string) => ModelData | null | undefined;
	getAllModels: () => Record<string, ModelData>;
	patchModel: (modelId: string, props: Partial<ModelConfig>) => void;
	updateModelGLTF: (modelId: string, gltf: GLTF) => void;
	// ─── MÉTODOS HELPER ────────────────────────────────────────
	cloneScene: (modelId: string) => THREE.Object3D | null;
	// getAnimations: (modelId: string) => THREE.AnimationClip[];
	getModelGLFT: (modelId: string) => GLTF | null;
	getModelGLFTData: (modelId: string) => Record<string, any>;
	getModelConfig: (modelId: string) => Record<string, any> | null;
	isModelLoaded: (modelId: string) => boolean;
	getModelCapabilities: (modelId: string) => {
		hasAnimations: boolean;
		hasLocomotion: boolean;
		hasTimeline: boolean;
		hasInteractions: boolean;
		isStatic: boolean;
	};
	// ─── LIMPIEZA ──────────────────────────────────────────────
	removeModel: (modelId: string) => void;
	clearModels: () => void;
	// getLoadingProgress: () => number;
	// loadModel: (modelId: string, gltf: GLTF) => void;
	// getAnimationGraph: (modelId: string) => any;
	// hasAnimations: (modelId: string) => boolean;
	// hasLocomotion: (modelId: string) => boolean;
}
