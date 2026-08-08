// components/modelInstance/ModelInstance.tsx
import { useRef, useEffect, useId, useState } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useActorStore } from "threeViewer/store/actor/actorStore";
import { Character } from "threeViewer/components/modelInstance/characters/Character";
import type { ModelConfig, ModelData } from "threeViewer/types";
import { useModelStore } from "src/threeViewer/store/model/modelStore";
import { StaticElement } from "three/examples/jsm/transpiler/AST.js";
// import { getModelData } from "src/threeViewer/hooks/models/useModelStore";

interface ModelInstanceProps {
	// config: ModelConfig;
	modelId: string;
	actorId?: string;
	position?: [number, number, number];
	rotation?: [number, number, number];
	scale?: [number, number, number];
}
interface ModelLoaderProps extends ModelInstanceProps {
	file: string;
}

export const ModelInstance = (props: ModelInstanceProps) => {
	const { modelId, actorId, position, rotation, scale } = props;
	// ─── IDs ────────────────────────────────────────────────────
	const internalActorId = useId();
	const finalActorId = actorId ? actorId : `${modelId}_${internalActorId}`;
	const groupRef = useRef<THREE.Group>(null);

	// ──── sotre hooks ──────────────
	const getModelCapabilities = useModelStore(
		(state) => state.getModelCapabilities,
	);
	const getModelGLFTData = useModelStore((state) => state.getModelGLFTData);

	const getModelConfig = useModelStore((state) => state.getModelConfig);

	const { scene, animations } = getModelGLFTData(modelId);
	const {
		hasAnimations,
		hasLocomotion,
		hasTimeline,
		hasInteractions,
		isStatic,
	} = getModelCapabilities(modelId);

	// const registerActor = useActorStore((s) => s.registerActor);

	if (hasAnimations && hasLocomotion) {
		const config = getModelConfig(modelId);

		// registerActor(finalActorId, groupRef, {
		// 	modelId,
		// 	type: "character",
		// 	capabilities: {
		// 		hasAnimations,
		// 		hasLocomotion,
		// 		hasTimeline,
		// 		hasInteractions,
		// 	},
		// 	graph: config?.animationGraph,
		// });

		return (
			<Character
				actorId={finalActorId}
				modelId={modelId}
				groupRef={groupRef}
				object={scene}
				animations={animations}
				capabilities={{
					hasAnimations,
					hasLocomotion,
					hasTimeline,
					hasInteractions,
				}}
				graph={config?.animationGraph}
				position={position}
				rotation={rotation}
				scale={scale}
			/>
		);
	}
	return (
		<primitive
			ref={groupRef}
			object={scene}
			position={position}
			rotation={rotation}
			scale={scale}
			receiveShadow
			castShadow
		/>
	);
};
