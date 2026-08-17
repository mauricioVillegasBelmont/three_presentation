// hooks/useCharacterAnimationManager.ts
import { useEffect, useCallback, useRef, useState } from "react";
import type { Group, AnimationClip, AnimationMixer } from "three";
import { useAnimations } from "@react-three/drei";
import { useAnimationResolver } from "threeViewer/hooks/animation/useAnimationResolver";
import { useAnimationTransition } from "threeViewer/hooks/animation/useAnimationTransition";
import { useAnimationEvents } from "threeViewer/hooks/animation/useAnimationEvents";
import { useActorStore } from "threeViewer/store/actor/actorStore";

import type {
	AnimationGraph,
	AnimationItem,
	AnimationsConfig,
	StatesObject,
} from "threeViewer/types";

import {
	// selectGraph,
	// selectCurrentAnimation,
	// selectCurrentState,
	selectIsPlaying,
	selectIsPaused,
} from "threeViewer/store/actor/actorSelectors";
import { hasAnimations } from "threeViewer/types/actor/actorGuards";

interface UseCharacterAnimationManagerParams {
	actorId: string;
	groupRef: React.RefObject<Group | null>;
	animations: AnimationClip[];
	animationGraph: AnimationGraph;
}
export interface CharacterAnimationMethods {
	isReady: boolean;
	play: () => void;
	pause: () => void;
	resume: () => void;
	stop: () => void;
	transitionTo: (
		newAnimation: string,
		override: Partial<Omit<AnimationItem, "state">>,
	) => void;
	setSpeed: (speed: number) => void;
	// getAnimationByProbability,
	// getAllStateAnimations,
	getCurrentState: () => string | null;
	getCurrentAnimation: () => string | null;
	// getCurrentAnimationConfig: () => currentAnimationConfig,
	// getCurrentStateConfig: () => currentStateConfig,
	// getCurrentPlayingStatus: () => ({
	// 	isPlaying,
	// 	isPaused,
	// 	isTransitioning: isTransitioningRef.current,
	// }),
	getAvailableStates: () => string[];
	getAvailableAnimations: () => string[];
	getPreviousState: () => string | null;
	getPreviousAnimation: () => string | null;
	subscribe: (event: string, callback: (detail: unknown) => void) => () => void;
	currentState: string | null;
	currentAnimation: string | null;
	isPlaying: boolean;
}

export const useCharacterAnimationManager = ({
	actorId,
	groupRef,
	animations,
	animationGraph,
}: UseCharacterAnimationManagerParams): CharacterAnimationMethods => {
	// TODO: to slow updateing using useActorStore or useState

	// ─── THREE.JS SETUP (Siempre se ejecuta) ───────────────────
	const [graph, setGraph] = useState(animationGraph);
	const [isReady, setIsReady] = useState(false);
	const [animationAliases, setAnimationAliases] = useState<
		Record<string, string>
	>({});
	const [animationsConfig, setAnimationConfig] =
		useState<AnimationsConfig | null>(null);
	const [statesConfig, setStatesConfig] = useState<StatesObject | null>(null);
	const [initialAnimation, setInitialAnimation] = useState<string | null>(null);
	const [autoplay, setAutoplay] = useState<boolean>(false);

	useEffect(() => {
		setGraph(animationGraph);
	}, [animationGraph]);

	const { actions, mixer, names } = useAnimations(animations, groupRef);

	// ─── STORE SELECTORS (Siempre se llaman, mismo orden) ──────
	const actor = useActorStore((s) => s.getActor(actorId));
	const currentAnimation = useActorStore((s) => s.getCurrentAnimation(actorId));
	const currentState = useActorStore((s) => s.getCurrentState(actorId));
	const isPlaying = useActorStore(selectIsPlaying(actorId));
	const isPaused = useActorStore(selectIsPaused(actorId));
	// ─── STORE ACTIONS ─────────────────────────────────────────
	const setCurrentAnimation = useActorStore((s) => s.setCurrentAnimation);
	const setCurrentState = useActorStore((s) => s.setCurrentState);
	const setPlayingStatus = useActorStore((s) => s.setPlayingStatus);
	const setPersistentAnimations = useActorStore(
		(s) => s.setPersistentAnimations,
	);
	// ─── INIT ──────────
	useEffect(() => {
		const hasAnimationCapability = hasAnimations(actor);
		const isReadyState = hasAnimationCapability && !!graph;
		if (isReadyState) {
			const {
				aliases,
				animationsConfig: animationsConfigSetup,
				states,
				initialAnimation: initialAnimationSetup,
				autoplay: autoplaySetup,
			} = graph;

			if (aliases && Object.keys(aliases).length > 0)
				setAnimationAliases(aliases);
			if (!animationsConfig) setAnimationConfig(animationsConfigSetup);
			if (!statesConfig) setStatesConfig(states);
			if (!autoplay) setAutoplay(autoplaySetup || false);
			if (!initialAnimation) setInitialAnimation(initialAnimationSetup);

			if (!currentAnimation)
				setCurrentAnimation(actorId, initialAnimationSetup);
			if (!currentState && animationsConfigSetup[initialAnimationSetup].state) {
				const initialState = animationsConfigSetup[initialAnimationSetup].state;
				setCurrentState(actorId, initialState);
			}
		}
	}, [
		actor,
		actorId,
		animationAliases,
		animationsConfig,
		autoplay,
		currentAnimation,
		currentState,
		graph,
		initialAnimation,
		setCurrentAnimation,
		setCurrentState,
		statesConfig,
	]);

	useEffect(() => {
		const hasAnimationCapability = hasAnimations(actor);
		const isReadyState = hasAnimationCapability && !!graph;
		if (currentAnimation && currentState) {
			setIsReady(isReadyState);
		}
	}, [actor, currentAnimation, currentState, graph]);

	const currentAnimationConfig = useCallback(() => {
		return animationsConfig
			? animationsConfig[currentAnimation as string]
			: null;
	}, [animationsConfig, currentAnimation]);

	const currentStateConfig = useCallback(() => {
		return statesConfig && currentState
			? statesConfig[currentState as string]
			: null;
	}, [currentState, statesConfig]);

	// ─── VALIDACIÓN (No retornamos, solo verificamos) ──────────

	// ─── REFS ──────────────────────────────────────────────────
	const prevAnimationRef = useRef<string | null>(null);
	const prevStateRef = useRef<string | null>(null);
	const loopedAnimationsRef = useRef<Set<string>>(new Set());
	const isInitRef = useRef<boolean>(false);
	const mixerRef = useRef<AnimationMixer | null>(null);
	const transitionToRef = useRef<(animation: string) => void>(() => {});

	useEffect(() => {
		mixerRef.current = mixer;
	}, [mixer]);

	// ─── SUB-HOOKS (Siempre se llaman, pero internamente manejan el caso null) ──
	const {
		resolveAnimationName,
		getAllStateAnimations,
		getAnimationConfig,
		getStateConfig,
		// getAnimationByProbability,
	} = useAnimationResolver({
		animationAliases,
		animationsConfig,
		states: statesConfig,
		actions,
		names,
	});

	const { performTransition } = useAnimationTransition({
		currentStateConfig: currentStateConfig(),
		isPlaying,
		isPaused,
		onTransitionComplete: () => {},
	});

	const { subscribe, setupMixerListener } = useAnimationEvents({
		currentAnimationConfig: currentAnimationConfig(),

		currentAnimation,
		getDefaultAnimation: () => initialAnimation!,
		getPreviousAnimation: () => prevAnimationRef.current,
		resolveAnimationName,
		actions,
		states: statesConfig || {},
		getAllStateAnimations,
		transitionTo: (animation: string) => transitionToRef.current?.(animation),
		loopedAnimationsRef,
	});

	// ─── INICIALIZACIÓN (Solo si está listo) ───────────────────

	useEffect(() => {
		if (!isReady || !mixerRef.current || !initialAnimation || isInitRef.current)
			return;
		const initTimeout = setTimeout(() => {
			const resolvedName = resolveAnimationName(initialAnimation);
			if (resolvedName) {
				setCurrentAnimation(actorId, initialAnimation);
				const config = getAnimationConfig(initialAnimation);
				if (config?.state) {
					setCurrentState(actorId, config.state);
				}
				if (autoplay) {
					const action = actions[resolvedName];
					if (action) {
						action.play();
						setPlayingStatus(actorId, {
							isPlaying: true,
							isPaused: false,
						});
					}
				}
			}
			isInitRef.current = true;
		}, 0);

		return () => clearTimeout(initTimeout);
	}, [
		isReady,
		mixer,
		initialAnimation,
		actorId,
		setCurrentAnimation,
		setCurrentState,
		setPlayingStatus,
		resolveAnimationName,
		getAnimationConfig,
		actions,
		autoplay,
	]);

	// ─── MIXER LISTENER ────────────────────────────────────────
	useEffect(() => {
		if (!isReady || !mixerRef.current) return;
		const cleanup = setupMixerListener(mixerRef.current);
		return cleanup;
	}, [isReady, setupMixerListener]);

	// ─── TRANSITION TO ─────────────────────────────────────────
	const transitionTo = useCallback(
		(
			newAnimation: string,
			override: Partial<Omit<AnimationItem, "state">> = {},
		) => {
			// console.trace(`[transitionTo] ${newAnimation}`, { currentAnimation });
			if (!isReady) return;
			const newAnimationConfig = getAnimationConfig(newAnimation, override);
			if (!newAnimationConfig) return;

			if (newAnimation === currentAnimation) {
				const resolvedName = resolveAnimationName(newAnimation);
				if (!resolvedName) return;
				const action = actions[resolvedName];
				if (newAnimationConfig.allowRestart && action) {
					action.reset();
				}
				if (action) action.play();
				return;
			}

			const nextStateConfig = getStateConfig(
				newAnimationConfig.state as string,
			);
			if (!nextStateConfig) return;

			const newAnimationName = resolveAnimationName(newAnimation);
			if (!newAnimationName) return;

			const currentAnimationName = resolveAnimationName(
				currentAnimation as string,
			);
			const toAction = actions[newAnimationName];
			if (!toAction) return;

			const fromAction = currentAnimationName
				? actions[currentAnimationName]
				: null;

			if (currentAnimation) {
				prevAnimationRef.current = currentAnimation;
			}

			performTransition(fromAction, toAction, newAnimationConfig);
			setCurrentAnimation(actorId, newAnimation);

			if (newAnimationConfig.state !== currentState) {
				if (currentState) {
					prevStateRef.current = currentState;
				}
				setCurrentState(actorId, newAnimationConfig.state as string);
			}
		},
		[
			isReady,
			getAnimationConfig,
			currentAnimation,
			getStateConfig,
			resolveAnimationName,
			actions,
			performTransition,
			setCurrentAnimation,
			actorId,
			currentState,
			setCurrentState,
		],
	);

	useEffect(() => {
		transitionToRef.current = transitionTo;
	}, [transitionTo]);

	// ─── CONTROLES BÁSICOS ─────────────────────────────────────
	const play = useCallback(() => {
		if (!isReady || !mixerRef.current || !currentAnimation) return;
		const currentAnimationName = resolveAnimationName(currentAnimation);
		if (!currentAnimationName) return;
		const action = actions[currentAnimationName];
		if (!action) return;

		action.play();
		setPlayingStatus(actorId, { isPlaying: true, isPaused: false });
		Object.values(actions).forEach((action) => {
			if (action) {
				action.paused = false;
			}
		});
	}, [
		isReady,
		actions,
		currentAnimation,
		resolveAnimationName,
		setPlayingStatus,
		actorId,
	]);

	const pause = useCallback(() => {
		if (!isReady || !mixerRef.current) return;
		setPlayingStatus(actorId, { isPlaying: false, isPaused: true });
		Object.values(actions).forEach((action) => {
			if (action) {
				action.paused = true;
			}
		});
	}, [isReady, actions, setPlayingStatus, actorId]);

	const resume = useCallback(() => {
		play();
	}, [play]);

	const stop = useCallback(() => {
		if (!isReady || !mixerRef.current) return;
		Object.values(actions).forEach((action) => {
			if (action) {
				action.stop();
				action.reset();
			}
		});
		setCurrentAnimation(actorId, initialAnimation!);
		const initialConfig = getAnimationConfig(initialAnimation!);
		if (initialConfig?.state) {
			setCurrentState(actorId, initialConfig.state);
		}
		setPersistentAnimations(actorId, []);
		setPlayingStatus(actorId, { isPlaying: false, isPaused: false });
	}, [
		isReady,
		actions,
		initialAnimation,
		getAnimationConfig,
		setCurrentAnimation,
		setCurrentState,
		setPersistentAnimations,
		setPlayingStatus,
		actorId,
	]);

	const setSpeed = useCallback(
		(speed: number) => {
			if (!isReady || !mixerRef.current) return;
			mixerRef.current.timeScale = speed;
		},
		[isReady],
	);

	// ─── RETURN (Siempre devuelve la misma estructura) ─────────
	return {
		isReady,
		play,
		pause,
		resume,
		stop,
		transitionTo,
		setSpeed,
		// getAnimationByProbability,
		// getAllStateAnimations,
		getCurrentState: () => currentState,
		getCurrentAnimation: () => currentAnimation,
		// getCurrentAnimationConfig: () => currentAnimationConfig,
		// getCurrentStateConfig: () => currentStateConfig,
		// getCurrentPlayingStatus: () => ({
		// 	isPlaying,
		// 	isPaused,
		// 	isTransitioning: isTransitioningRef.current,
		// }),
		getAvailableStates: () => Object.keys(statesConfig || {}),
		getAvailableAnimations: () => Object.keys(animationsConfig || {}),
		getPreviousState: () => prevStateRef.current,
		getPreviousAnimation: () => prevAnimationRef.current,
		subscribe,
		currentState,
		currentAnimation,
		isPlaying,
	};
};
