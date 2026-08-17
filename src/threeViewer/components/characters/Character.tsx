// components/characters/Character.tsx
import { useEffect } from "react";
import type { RefObject } from "react";
import * as THREE from "three";

import { useCharacterAnimationManager } from "threeViewer/hooks/characters/useCharacterAnimationManager";
import { useActorStore } from "threeViewer/store/actor/actorStore";
import { CharacterCommands } from "threeViewer/components/contols/CharacterCommands";

import type {
	ActorCapabilities,
	ActorType,
	AnimationGraph,
} from "threeViewer/types";
// import { useCharacterLocomotion } from "threeViewer/hooks/characters/useCharacterLocomotion";

export interface CharacterProps {
	actorId: string;
	modelId: string;
	object: THREE.Object3D;
	animations: THREE.AnimationClip[];
	graph: AnimationGraph;
	type?: ActorType;
	capabilities?: ActorCapabilities;
	groupRef: RefObject<THREE.Group<THREE.Object3DEventMap> | null>;
	position?: [number, number, number];
	rotation?: [number, number, number];
	scale?: [number, number, number];
}

export const Character = (props: CharacterProps) => {
	const {
		actorId,
		modelId,
		object,
		groupRef,
		animations,
		type = "character",
		capabilities = {
			hasAnimations: false,
			hasLocomotion: false,
			hasTimeline: false,
			hasInteractions: false,
			isStatic: false,
		},
		graph,
		position = [0, 0, 0],
		rotation = [0, 0, 0],
		scale = [1, 1, 1],
	} = props;

	// ─── STORE ──────────────────────────────────────────────────
	const registerActor = useActorStore((s) => s.registerActor);
	const unregisterActor = useActorStore((s) => s.unregisterActor);

	// ─── REGISTRO EN STORE ─────────────────────────────────────
	useEffect(() => {
		registerActor(actorId, groupRef, { modelId, type, capabilities, graph });
		return () => {
			unregisterActor(actorId);
		};
	}, [
		actorId,
		modelId,
		registerActor,
		unregisterActor,
		groupRef,
		type,
		capabilities,
		graph,
	]);

	// ─── HOOK DE ANIMACIÓN (Siempre se ejecuta, defensivo) ─────
	const animationControls = useCharacterAnimationManager({
		actorId,
		groupRef,
		animations,
		animationGraph: graph,
	});
	// animationControls.transitionTo("walk");

	// TODO
	// const locomotionControls = useCharacterLocomotion({
	// 	actorId,
	// 	groupRef,
	// 	graph,
	// });

	if (!animationControls.isReady) return null;

	// ─── RENDER ─────────────────────────────────────────────────
	return (
		<>
			{/* ✅ CharacterCommands anidado como hijo */}
			<CharacterCommands
				actorId={actorId}
				hasAnimations={capabilities.hasAnimations}
				animationControls={animationControls}
			/>

			<primitive
				ref={groupRef}
				object={object}
				position={position}
				rotation={rotation}
				scale={scale}
				receiveShadow
				castShadow
			/>
		</>
	);
};
