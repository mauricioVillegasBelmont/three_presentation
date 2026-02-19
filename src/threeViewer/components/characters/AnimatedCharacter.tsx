// components/AnimatedCharacter.tsx
import React, {
	useRef,
	useEffect,
	forwardRef,
	useImperativeHandle,
	Suspense,
} from "react";
import * as THREE from "three";

import { useGLTF } from "@react-three/drei";
import { useAnimationOrchestrator } from "threeViewer/hooks/useAnimationOrchestrator";

import type { AnimationGraph } from "threeViewer/types/animation.types";

interface AnimatedCharacterProps {
	model: string;
	characterAnimationGraph: AnimationGraph;
	position?: [number, number, number];
	rotation?: [number, number, number];
	scale?: [number, number, number];
	onStateChange?: (state: string, animation: string | null) => void;
}

export const AnimatedCharacter = forwardRef<unknown, AnimatedCharacterProps>(
	(props, ref) => {
		const {
			model,
			characterAnimationGraph,
			position = [0, 0, 0],
			rotation = [0, 0, 0],
			scale = [1, 1, 1],
			onStateChange,
		} = props;

		const groupRef = useRef<THREE.Group>(null);
		const { scene, animations } = useGLTF(model, true);

		// Inicializar orquestador
		const animationOrchestrator = useAnimationOrchestrator(
			groupRef as React.RefObject<THREE.Group>,
			animations,
			characterAnimationGraph
		);

		// Suscribirse a cambios
		useEffect(() => {
			const unsubscribe = animationOrchestrator.subscribe(
				(state, animation) => {
					console.log(`State changed to: ${state}, Animation: ${animation}`);
					onStateChange?.(state, animation);
				}
			);

			return unsubscribe;
		}, [animationOrchestrator, onStateChange]);

		// Exponer orquestador via ref
		useImperativeHandle(ref, () => animationOrchestrator, [
			animationOrchestrator,
		]);

		return (
			<Suspense
				fallback={
					<group position={position || [0, 0, 0]}>
						<mesh>
							<boxGeometry args={[1, 1, 1]} />
							<meshBasicMaterial color="gray" wireframe />
						</mesh>
					</group>
				}>
				<group
					ref={groupRef}
					position={position}
					rotation={rotation}
					scale={scale}>
					<primitive receiveShadow castShadow object={scene} />
				</group>
			</Suspense>
		);
	}
);
