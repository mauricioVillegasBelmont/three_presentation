// hooks/useActorTimeline.ts
import { useEffect, useRef, useCallback, useState } from "react";
import type { Group } from "three";
import { useFrame } from "@react-three/fiber";
import { Easing } from "threeViewer/utils/easing";
import type { AnimationOrchestrator } from "src/threeViewer/types/animation/animation.types.old";
import type {
	ActorTimeline,
	ActorEvent,
	ActorPropertyAnimation,
} from "threeViewer/types/actor.types";
import { useActorStore } from "src/threeViewer/store/actor/actorStore";

interface UseActorTimelineProps {
	actorId: string;
	timeline: ActorTimeline | null;
	animationOrchestrator: AnimationOrchestrator;
	groupRef: React.RefObject<Group>;
	onTimelineComplete?: () => void;
}

interface UseActorTimelineReturn {
	isPlaying: boolean;
	/** @deprecated Use getCurrentTime() to avoid render-time ref access */
	currentTime: number;
	play: () => void;
	pause: () => void;
	stop: () => void;
	resume: () => void;
}

export const useActorTimeline = (
	props: UseActorTimelineProps,
): UseActorTimelineReturn => {
	const {
		actorId,
		timeline,
		animationOrchestrator,
		groupRef,
		onTimelineComplete,
	} = props;

	// Local state refs
	const [isPlaying, setIsPlaying] = useState(false);
	const isPlayingRef = useRef(false);
	const currentTimeRef = useRef(0);
	const [currentTimeState, setCurrentTimeState] = useState(0);
	const processedEventsRef = useRef<Set<number>>(new Set());
	const lastTimeRef = useRef<number | null>(null);

	// Store actions
	const { setControlMode, stopTimeline, updatePropertyAnimation } =
		useActorStore();

	// Property animation tracking
	const propertyAnimationsRef = useRef<{
		position: {
			current: [number, number, number];
			animation: ActorPropertyAnimation | null;
		};
		rotation: {
			current: [number, number, number];
			animation: ActorPropertyAnimation | null;
		};
		scale: {
			current: [number, number, number];
			animation: ActorPropertyAnimation | null;
		};
	}>({
		position: { current: [0, 0, 0], animation: null },
		rotation: { current: [0, 0, 0], animation: null },
		scale: { current: [1, 1, 1], animation: null },
	});

	// Process a single event
	const processEvent = useCallback(
		(event: ActorEvent) => {
			const { type, data } = event;

			switch (type) {
				case "ANIMATION_PLAY": {
					const { animation, transition } = data as {
						animation: string;
						transition?: any;
					};
					animationOrchestrator.play(animation, transition);
					break;
				}

				case "ANIMATION_STOP": {
					animationOrchestrator.stop();
					break;
				}

				case "ANIMATION_PAUSE": {
					animationOrchestrator.pause();
					break;
				}

				case "ANIMATION_RESUME": {
					animationOrchestrator.resume();
					break;
				}

				case "STATE_TRANSITION": {
					const { state, transition } = data as {
						state: string;
						transition?: any;
					};
					animationOrchestrator.transitionTo(state, transition);
					break;
				}

				case "POSITION_MOVE": {
					const animData = data as ActorPropertyAnimation;
					propertyAnimationsRef.current.position.animation = animData;
					animData.onStart?.();
					break;
				}

				case "ROTATION_MOVE": {
					const animData = data as ActorPropertyAnimation;
					propertyAnimationsRef.current.rotation.animation = animData;
					animData.onStart?.();
					break;
				}

				case "SCALE_CHANGE": {
					const animData = data as ActorPropertyAnimation;
					propertyAnimationsRef.current.scale.animation = animData;
					animData.onStart?.();
					break;
				}

				case "SPEED_CHANGE": {
					const { speed } = data as { speed: number };
					animationOrchestrator.setSpeed(speed);
					break;
				}

				case "CONTROL_MODE_SWITCH": {
					const { mode } = data as {
						mode: import("threeViewer/types/actor.types").ActorControlMode;
					};
					setControlMode(actorId, mode);
					break;
				}
			}
		},
		[animationOrchestrator, actorId, setControlMode],
	);

	// Update property animations with interpolation
	const updatePropertyAnimations = useCallback(
		(deltaTime: number) => {
			const group = groupRef.current;
			if (!group) return;

			// Update position
			const posAnim = propertyAnimationsRef.current.position.animation;
			if (posAnim) {
				const current = propertyAnimationsRef.current.position.current;
				const target = posAnim.target;
				const duration = posAnim.duration;
				const easing = posAnim.easing || Easing.linear;

				// Calculate progress based on deltaTime and duration
				const progress = Math.min(deltaTime / duration, 1);
				const easedProgress = easing(progress);

				// Interpolate each component
				const newPosition: [number, number, number] = [
					current[0] + (target[0] - current[0]) * easedProgress,
					current[1] + (target[1] - current[1]) * easedProgress,
					current[2] + (target[2] - current[2]) * easedProgress,
				];

				group.position.set(newPosition[0], newPosition[1], newPosition[2]);
				propertyAnimationsRef.current.position.current = newPosition;

				// Complete animation
				if (progress >= 1) {
					propertyAnimationsRef.current.position.animation = null;
					posAnim.onComplete?.();
					updatePropertyAnimation(actorId, "position", null);
				}
			}

			// Update rotation
			const rotAnim = propertyAnimationsRef.current.rotation.animation;
			if (rotAnim) {
				const current = propertyAnimationsRef.current.rotation.current;
				const target = rotAnim.target;
				const duration = rotAnim.duration;
				const easing = rotAnim.easing || Easing.linear;

				const progress = Math.min(deltaTime / duration, 1);
				const easedProgress = easing(progress);

				const newRotation: [number, number, number] = [
					current[0] + (target[0] - current[0]) * easedProgress,
					current[1] + (target[1] - current[1]) * easedProgress,
					current[2] + (target[2] - current[2]) * easedProgress,
				];

				group.rotation.set(newRotation[0], newRotation[1], newRotation[2]);
				propertyAnimationsRef.current.rotation.current = newRotation;

				if (progress >= 1) {
					propertyAnimationsRef.current.rotation.animation = null;
					rotAnim.onComplete?.();
					updatePropertyAnimation(actorId, "rotation", null);
				}
			}

			// Update scale
			const scaleAnim = propertyAnimationsRef.current.scale.animation;
			if (scaleAnim) {
				const current = propertyAnimationsRef.current.scale.current;
				const target = scaleAnim.target;
				const duration = scaleAnim.duration;
				const easing = scaleAnim.easing || Easing.linear;

				const progress = Math.min(deltaTime / duration, 1);
				const easedProgress = easing(progress);

				const newScale: [number, number, number] = [
					current[0] + (target[0] - current[0]) * easedProgress,
					current[1] + (target[1] - current[1]) * easedProgress,
					current[2] + (target[2] - current[2]) * easedProgress,
				];

				group.scale.set(newScale[0], newScale[1], newScale[2]);
				propertyAnimationsRef.current.scale.current = newScale;

				if (progress >= 1) {
					propertyAnimationsRef.current.scale.animation = null;
					scaleAnim.onComplete?.();
					updatePropertyAnimation(actorId, "scale", null);
				}
			}
		},
		[groupRef, actorId, updatePropertyAnimation],
	);

	// Main frame loop for timeline processing
	useFrame((state, delta) => {
		if (!isPlayingRef.current || !timeline) return;

		// Track real time for timeline
		if (lastTimeRef.current === null) {
			lastTimeRef.current = state.clock.elapsedTime;
			return;
		}

		const elapsed = state.clock.elapsedTime - lastTimeRef.current;
		lastTimeRef.current = state.clock.elapsedTime;

		// Update timeline time
		currentTimeRef.current += elapsed;
		setCurrentTimeState(currentTimeRef.current);

		// Process events that should trigger at current time
		timeline.forEach((event, index) => {
			if (
				event.time <= currentTimeRef.current &&
				!processedEventsRef.current.has(index)
			) {
				processedEventsRef.current.add(index);
				processEvent(event);
			}
		});

		// Update property animations
		updatePropertyAnimations(delta);

		// Check if timeline is complete
		const maxTime = Math.max(...timeline.map((e) => e.time));
		if (currentTimeRef.current >= maxTime) {
			setIsPlaying(false);
			isPlayingRef.current = false;
			stopTimeline(actorId);
			onTimelineComplete?.();
		}
	});

	// Initialize property values from group
	useEffect(() => {
		const group = groupRef.current;
		if (group) {
			propertyAnimationsRef.current.position.current = [
				group.position.x,
				group.position.y,
				group.position.z,
			];
			propertyAnimationsRef.current.rotation.current = [
				group.rotation.x,
				group.rotation.y,
				group.rotation.z,
			];
			propertyAnimationsRef.current.scale.current = [
				group.scale.x,
				group.scale.y,
				group.scale.z,
			];
		}
	}, [groupRef]);

	// Control functions
	const play = useCallback(() => {
		setIsPlaying(true);
		isPlayingRef.current = true;
		lastTimeRef.current = null;
		processedEventsRef.current.clear();
		currentTimeRef.current = 0;
		setCurrentTimeState(0);
	}, []);

	const pause = useCallback(() => {
		setIsPlaying(false);
		isPlayingRef.current = false;
		lastTimeRef.current = null;
	}, []);

	const stop = useCallback(() => {
		setIsPlaying(false);
		isPlayingRef.current = false;
		lastTimeRef.current = null;
		processedEventsRef.current.clear();
		currentTimeRef.current = 0;
		setCurrentTimeState(0);
	}, []);

	const resume = useCallback(() => {
		setIsPlaying(true);
		isPlayingRef.current = true;
		lastTimeRef.current = null;
	}, []);

	return {
		isPlaying,
		currentTime: currentTimeState,
		play,
		pause,
		stop,
		resume,
	};
};
