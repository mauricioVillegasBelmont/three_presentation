// components/actors/Actor.tsx
import {
	useRef,
	useEffect,
	useCallback,
	forwardRef,
	useImperativeHandle,
	useReducer,
	type RefObject,
	Suspense,
} from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

import { useAnimationOrchestrator } from "threeViewer/hooks/useAnimationOrchestrator";
import { useActorTimeline } from "threeViewer/hooks/useActorTimeline";
import { useActorExternalControl } from "threeViewer/hooks/useActorExternalControl";
import { useActorStore } from "threeViewer/store/actorStore";
import { actorReducer } from "threeViewer/reducers/actorReducer";

import type {
	ActorReducerState,
	AnimationOrchestrator,
	ActorTimeline,
	ActorControlMode,
	AnimationGraph,
} from "src/threeViewer/types";
import { useGLTF } from "@react-three/drei";

const initialActorState: ActorReducerState = {
	controlMode: "IDLE",
	isTimelineLoaded: false,
	isExternalControlEnabled: false,
};

/**
 * Actor component props
 */
export interface ActorProps {
	/** Unique identifier for this actor */
	actorId: string;
	/** Character model */
	model: string;

	/** Timeline for this actor (optional - can be controlled by Director) */
	characterAnimationGraph: AnimationGraph;

	/** Timeline for this actor (optional - can be controlled by Director) */
	timeline?: ActorTimeline;
	/** Enable external controls when not playing timeline */
	enableExternalControls?: boolean;
	/** Model Golbal atrributes */
	position?: [number, number, number];
	rotation?: [number, number, number];
	scale?: [number, number, number];
	/** Callback when animation state changes */
	onStateChange?: (state: string, animation: string | null) => void;
	/** Callback when control mode changes */
	onModeChange?: (mode: ActorControlMode) => void;
}

export const Actor = forwardRef<unknown, ActorProps>((props, ref) => {
	const {
		actorId,
		model,
		characterAnimationGraph,
		position = [0, 0, 0],
		rotation = [0, 0, 0],
		scale = [1, 1, 1],
		timeline,
		enableExternalControls = false,
		onStateChange,
		onModeChange,
	} = props;

	// Local state via reducer
	const [, dispatch] = useReducer(actorReducer, initialActorState);

	// Refs
	const groupRef = useRef<THREE.Group>(null);
	const externalControlRef = useRef<ReturnType<
		typeof useActorExternalControl
	> | null>(null);

	const { scene, animations } = useGLTF(model, true);

	// Inicializar orquestador
	const animationOrchestrator = useAnimationOrchestrator(
		groupRef as React.RefObject<THREE.Group>,
		animations,
		characterAnimationGraph
	);

	// Suscribirse a cambios
	useEffect(() => {
		const unsubscribe = animationOrchestrator.subscribe((state, animation) => {
			// console.log(`State changed to: ${state}, Animation: ${animation}`);
			onStateChange?.(state, animation);
		});

		return unsubscribe;
	}, [animationOrchestrator, onStateChange]);

	// Exponer orquestador via ref
	useImperativeHandle(ref, () => animationOrchestrator, [
		animationOrchestrator,
	]);

	// Store actions
	const {
		setControlMode,
		loadTimeline,
		startTimeline,
		stopTimeline,
		getActorState,
	} = useActorStore();

	// Extract animation graph from children
	const animationGraph = characterAnimationGraph || {
		initialState: "idle",
		states: {},
	};

	// Initialize timeline in store
	useEffect(() => {
		if (timeline) {
			loadTimeline(actorId, timeline);
			dispatch({ type: "SET_TIMELINE_LOADED", payload: true });
		}
	}, [actorId, timeline, loadTimeline]);

	// Initialize timeline hook
	const {
		isPlaying: isTimelinePlaying,
		play: playTimeline,
		stop: stopTimelineLocal,
	} = useActorTimeline({
		actorId,
		timeline: timeline || null,
		animationOrchestrator: animationOrchestrator,
		groupRef: groupRef as RefObject<THREE.Group>,
		onTimelineComplete: useCallback(() => {
			// Return to initial state after timeline completes
			if (animationGraph.initialState) {
				animationOrchestrator.transitionTo(animationGraph.initialState);
			}

			// Switch to external control if enabled
			if (enableExternalControls) {
				dispatch({ type: "SET_EXTERNAL_CONTROL", payload: true });
				setControlMode(actorId, "EXTERNAL_CONTROL");
			} else {
				setControlMode(actorId, "IDLE");
			}

			dispatch({
				type: "SET_MODE",
				payload: enableExternalControls ? "EXTERNAL_CONTROL" : "IDLE",
			});
		}, [
			animationOrchestrator,
			animationGraph.initialState,
			enableExternalControls,
			actorId,
			setControlMode,
		]),
	});

	// Initialize external control hook
	const externalControl = useActorExternalControl({
		actorId,
		enabled: enableExternalControls && !isTimelinePlaying,
		animationOrchestrator: animationOrchestrator as AnimationOrchestrator,
		groupRef: groupRef as RefObject<THREE.Group>,
	});

	useEffect(() => {
		externalControlRef.current = externalControl;
	}, [externalControl]);

	// Handle timeline playback start
	useEffect(() => {
		if (timeline && isTimelinePlaying) {
			startTimeline(actorId);
			dispatch({ type: "SET_MODE", payload: "PLAYING_TIMELINE" });
			onModeChange?.("PLAYING_TIMELINE");
		}
	}, [timeline, isTimelinePlaying, startTimeline, actorId, onModeChange]);

	// Expose orchestrator and control methods via ref
	useImperativeHandle(ref, () => ({
		// Animation orchestrator methods
		play: (animation: string) => animationOrchestrator.play(animation),
		transitionTo: (state: string) => animationOrchestrator.transitionTo(state),
		pause: () => animationOrchestrator.pause(),
		resume: () => animationOrchestrator.resume(),
		stop: () => animationOrchestrator.stop(),
		setSpeed: (speed: number) => animationOrchestrator.setSpeed(speed),
		getCurrentState: () => animationOrchestrator.getCurrentState(),
		getCurrentAnimation: () => animationOrchestrator.getCurrentAnimation(),

		// Timeline control methods
		playTimeline,
		stopTimeline: () => {
			stopTimelineLocal();
			stopTimeline(actorId);
		},

		// External control methods (only when not playing timeline)
		moveForward: externalControl.moveForward,
		moveBackward: externalControl.moveBackward,
		rotateLeft: externalControl.rotateLeft,
		rotateRight: externalControl.rotateRight,
		stopMovement: externalControl.stopMovement,

		// State
		getControlMode: () => getActorState(actorId)?.controlMode || "IDLE",
	}));

	// Update external control movement on each frame
	useFrame(() => {
		if (
			enableExternalControls &&
			!isTimelinePlaying &&
			externalControlRef.current
		) {
			// Call the internal update method
			const ctrl = externalControlRef.current as any;
			if (ctrl._updateMovement) {
				ctrl._updateMovement();
			}
		}
	});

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
});
