// hooks/useCharacterLocomotion.tsx
import { useFrame } from "@react-three/fiber";
import { useRef, useMemo, useEffect } from "react";
import type { RefObject } from "react";
import * as THREE from "three";
import type { AnimationGraph } from "threeViewer/types";
// import { BehaviorFactory } from "threeViewer/behaviors/BehaviorFactory";
import type { LocomotionBehavior } from "threeViewer/behaviors/LocomotionBehavior";
import { useActorStore } from "threeViewer/store/actor/actorStore";
import {
	selectCurrentState,
	selectMovementIntent,
} from "threeViewer/store/actor/actorSelectors";
// import { hasLocomotion } from "threeViewer/types/actor/actorGuards";

interface UseCharacterLocomotionProps {
	actorId: string;
	groupRef: RefObject<THREE.Group<THREE.Object3DEventMap>>;
	graph: AnimationGraph;
}

/**
 * Hook de locomoción - SOLO maneja movimiento
 *
 * Responsabilidades:
 * ✅ Leer intent del actorStore
 * ✅ Leer graph del actorStore (para saber qué behavior usar)
 * ✅ Ejecutar behaviors en cada frame
 * ❌ NO maneja animaciones (eso es useCharacterAnimationManager)
 * ❌ NO actualiza estado de animación
 */
export const useCharacterLocomotion = ({
	actorId,
	groupRef,
	graph,
}: UseCharacterLocomotionProps) => {
	// ─── LECTURA DEL STORE ────────────────────────────────────
	// const graph = useActorStore(selectGraph(actorId)) as AnimationGraph;
	const currentState = useActorStore(selectCurrentState(actorId));
	const movementIntent = useActorStore(selectMovementIntent(actorId));
	// ─── API PARA BEHAVIORS (vía dispatch) ────────────────────
	const dispatch = useActorStore((s) => s.dispatch);

	const animationManagerAPI = useMemo(
		() => ({
			setSpeed: (speed: number) =>
				dispatch(actorId, { type: "setSpeed", payload: { speed } }),
			transitionTo: (animation: string) =>
				dispatch(actorId, {
					type: "transitionTo",
					payload: { animation },
				}),
			currentState,
			currentAnimation: null,
		}),
		[actorId, currentState, dispatch],
	);

	// ─── BEHAVIOR MANAGEMENT ──────────────────────────────────
	const behaviorRef = useRef<LocomotionBehavior | null>(null);
	// const factory = useMemo(() => new BehaviorFactory(), []);
	const lastBehaviorNameRef = useRef<string | null>(null);

	// ─── FRAME LOOP ───────────────────────────────────────────
	useFrame((_, delta) => {
		if (!groupRef.current || !currentState || !graph) return;

		const stateConfig = graph.states[currentState];
		const locomotionConfig = stateConfig?.locomotion;

		if (!locomotionConfig?.behavior) return;

		if (
			!behaviorRef.current ||
			lastBehaviorNameRef.current !== locomotionConfig.behavior ||
			behaviorRef.current.needsUpdate?.(locomotionConfig.config)
		) {
			if (behaviorRef.current) {
				behaviorRef.current.onExit?.({
					groupRef,
					intent: movementIntent || {
						direction: new THREE.Vector3(0, 0, 0),
						speed: 0,
						active: false,
					},
					animationManager: animationManagerAPI,
					delta,
					graph,
				});
			}

			// behaviorRef.current = factory.create(locomotionConfig);
			lastBehaviorNameRef.current = locomotionConfig.behavior;

			behaviorRef.current?.onEnter?.({
				groupRef,
				intent: movementIntent || {
					direction: new THREE.Vector3(0, 0, 0),
					speed: 0,
					active: false,
				},
				animationManager: animationManagerAPI,
				delta,
				graph,
			});
		}

		const intent = movementIntent || {
			direction: new THREE.Vector3(0, 0, 0),
			speed: 0,
			active: false,
		};

		behaviorRef.current?.execute({
			groupRef,
			intent,
			animationManager: animationManagerAPI,
			delta,
			graph,
		});

		behaviorRef.current?.onUpdate?.({
			groupRef,
			intent,
			animationManager: animationManagerAPI,
			delta,
			graph,
		});
	});

	// ─── CLEANUP ──────────────────────────────────────────────
	useEffect(() => {
		return () => {
			if (behaviorRef.current) {
				// eslint-disable-next-line react-hooks/exhaustive-deps
				behaviorRef.current.onExit?.({
					groupRef,
					intent: movementIntent || {
						direction: new THREE.Vector3(0, 0, 0),
						speed: 0,
						active: false,
					},
					animationManager: animationManagerAPI,
					delta: 0,
					graph: graph || ({} as AnimationGraph),
				});
			}
		};
	}, [groupRef, movementIntent, animationManagerAPI, graph]);
};
