import { useGLTF } from "@react-three/drei";

import { useModelStore } from "threeViewer/store/model/modelStore";
import { cloneModel } from "threeViewer/utils";
import type {
	// AnimationGraphConfig,
	// ModelData,
	StateItem,
} from "threeViewer/types";

export const useModelInstance = (
	modelId: string,
	file: string,
	clone: boolean,
) => {
	const gltf = useGLTF(file);
	const getModelAnimationGraph = useModelStore(
		(state) => state.getModelAnimationGraph,
	);

	const {
		scene: originalScene,
		nodes, // Objeto indexado con todos los nodos (Meshes, Groups, etc.) por su nombre.
		materials, // Objeto indexado con todos los materiales por su nombre.
		cameras, // Array con las cámaras guardadas en el archivo 3D.
		asset,
		animations,
	} = gltf;

	const scene = clone ? cloneModel(originalScene) : originalScene;

	const getModelCapabilities = () => {
		const animationGraph = getModelAnimationGraph(modelId);

		const hasAnim = animations.length > 0;
		const hasLocom = animationGraph
			? Object.values(animationGraph.states || {}).some(
					(state: StateItem) => state.locomotion?.enabled !== false,
				)
			: false;

		return {
			hasAnimations: hasAnim,
			hasLocomotion: hasLocom,
			hasTimeline: false,
			hasInteractions: false,
			isStatic: !hasAnim && !hasLocom,
		};
	};

	return {
		scene,
		animations,
		getModelCapabilities,
		// elementos extra
		nodes,
		materials,
		cameras,
		asset,
	};
};
