// components/modelInstance/ModelInstance.tsx
import { useRef, useId } from "react";
import * as THREE from "three";

import { Character } from "threeViewer/components/characters/Character";
import { useModelStore } from "threeViewer/store/model/modelStore";

import { useModelInstance } from "./hooks/useModelInstance";
import type { AnimationGraph } from "threeViewer/types";
interface ModelInstanceProps {
	// config: ModelConfig;
	modelId: string;
	actorId?: string;
	position?: [number, number, number];
	rotation?: [number, number, number];
	scale?: [number, number, number];
}

export const ModelInstance = (props: ModelInstanceProps) => {
	const { modelId, actorId, position, rotation, scale } = props;
	// ─── IDs ────────────────────────────────────────────────────
	const internalActorId = useId();
	const finalActorId = actorId ? actorId : `${modelId}_${internalActorId}`;
	const groupRef = useRef<THREE.Group>(null);

	const getModelAnimationGraph = useModelStore(
		(state) => state.getModelAnimationGraph,
	);
	const getModelfile = useModelStore((state) => state.getModelfile);

	const file = getModelfile(modelId) as string;

	const { scene, animations, getModelCapabilities } = useModelInstance(
		modelId,
		file,
		false,
	);

	// ──── sotre hooks ──────────────

	const {
		hasAnimations,
		hasLocomotion,
		hasTimeline,
		hasInteractions,
		// isStatic,
	} = getModelCapabilities();
	if (hasAnimations && hasLocomotion) {
		const animationGraph = getModelAnimationGraph(modelId);
		const graph = animationGraph || ({} as AnimationGraph);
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
				graph={graph}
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
