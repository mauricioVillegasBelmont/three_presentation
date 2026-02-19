// hooks/useAnimationOrchestrator.ts
import { useState, useEffect, useRef, useCallback } from "react";
import { AnimationAction, LoopRepeat, LoopOnce } from "three";
import type { Group, AnimationClip } from "three";
import { useAnimations } from "@react-three/drei";
import { Easing } from "threeViewer/utils/easing";
import type {
	AnimationState,
	AnimationGraph,
	AnimationTransition,
	AnimationOrchestrator,
} from "threeViewer/types/animation.types";

export const useAnimationOrchestrator = (
	groupRef: React.RefObject<Group>,
	animations: AnimationClip[] = [],
	graph: AnimationGraph
): AnimationOrchestrator => {
	// Usar useAnimations de drei para el manejo base
	const { actions, mixer, names } = useAnimations(animations, groupRef);

	// Estado del orquestador
	const [currentState, setCurrentState] = useState<string>(graph.initialState);
	const [currentAnimation, setCurrentAnimation] = useState<string | null>(null);
	const [isPlaying, setIsPlaying] = useState<boolean>(true);

	// Referencias para manejar secuencias
	const currentActionRef = useRef<AnimationAction | null>(null);
	const timeScaleRef = useRef<number>(1);
	const isTransitioningRef = useRef<boolean>(false);
	// Track previous state for recovery after interrupting animations
	const previousStateRef = useRef<string>(graph.initialState);
	// ✅ Track which animations should be looped to prevent false "finished" events
	const loopedAnimationsRef = useRef<Set<string>>(new Set());

	// Sistema de suscripción para cambios de estado
	const listenersRef = useRef<
		Set<(state: string, animation: string | null) => void>
	>(new Set());

	// Resolve animation name using aliases and pattern matching
	const resolveAnimationName = useCallback(
		(name: string): string | null => {
			// 1. Direct match - check if name exists in actions
			if (actions[name]) {
				return name;
			}

			// 2. Alias lookup - check graph.aliases
			if (graph.aliases?.[name]) {
				const aliasedName = graph.aliases[name];
				if (actions[aliasedName]) {
					return aliasedName;
				}
			}

			// 3. Pattern match - search for animation containing the logical name
			const lowerName = name.toLowerCase();
			const patternMatch = names.find((n) =>
				n.toLowerCase().includes(lowerName)
			);
			if (patternMatch && actions[patternMatch]) {
				return patternMatch;
			}

			// No match found
			return null;
		},
		[actions, names, graph.aliases]
	);

	// Obtener el estado actual del graph
	const getState = useCallback(
		(stateName: string): AnimationState | undefined => {
			return graph.states[stateName];
		},
		[graph]
	);

	// Función para notificar a los listeners
	const notifyListeners = useCallback(() => {
		listenersRef.current.forEach((listener) =>
			listener(currentState, currentAnimation)
		);
	}, [currentState, currentAnimation]);

	// Función para realizar transición entre animaciones
	const performTransition = useCallback(
		(
			fromAction: AnimationAction | null,
			toAction: AnimationAction,
			transition: AnimationTransition,
			onComplete?: () => void
		) => {
			if (!fromAction || transition.duration === 0) {
				// No fromAction or instant transition - just play the toAction
				if (fromAction) {
					// ✅ Fade out instead of abrupt stop to prevent "finished" event
					fromAction.setEffectiveWeight(0);
				}
				toAction.reset();
				toAction.setEffectiveWeight(1);
				toAction.play();
				onComplete?.();
				return;
			}

			isTransitioningRef.current = true;
			toAction.reset();
			toAction.setEffectiveWeight(0);
			toAction.play();

			const startTime = performance.now();
			const easingFn = transition.easing || Easing.linear;

			const animateTransition = () => {
				const now = performance.now();
				const elapsed = (now - startTime) / 1000;
				const progress = Math.min(elapsed / transition.duration, 1);
				const easedProgress = easingFn(progress);

				// ✅ Apply eased progress to cross-fade weights
				fromAction.setEffectiveWeight(1 - easedProgress);
				toAction.setEffectiveWeight(easedProgress);

				if (progress < 1) {
					requestAnimationFrame(animateTransition);
				} else {
					// ✅ Don't call fromAction.stop() - let it fade out naturally
					// This prevents triggering "finished" event on looped animations
					fromAction.setEffectiveWeight(0);
					toAction.setEffectiveWeight(1);
					isTransitioningRef.current = false;
					onComplete?.();
				}
			};

			requestAnimationFrame(animateTransition);
		},
		[] // mixer is accessed via closure from useAnimations, no need in deps
	);

	// Función para determinar la transición a usar
	const determineTransition = useCallback(
		(
			name: string,
			providedTransition?: AnimationTransition
		): AnimationTransition | undefined => {
			if (providedTransition) {
				return providedTransition;
			}
			const state = getState(currentState);
			return state?.transitions[name];
		},
		[currentState, getState]
	);

	// Reproducir una animación específica
	const play = useCallback(
		(name: string, transition?: AnimationTransition) => {
			// Resolve animation name using aliases and pattern matching
			const resolvedName = resolveAnimationName(name);

			if (!resolvedName) {
				console.warn(
					`Animation "${name}" not found (no direct match, alias, or pattern match). Available: ${names.join(
						", "
					)}`
				);
				return;
			}

			const toAction = actions[resolvedName];

			if (!toAction) {
				console.warn(
					`Animation action for "${resolvedName}" is null. Available: ${names.join(
						", "
					)}`
				);
				return;
			}

			// Obtener el estado actual para verificar configuración de loop
			const currentStateObj = getState(currentState);

			// Encontrar la configuración de animación específica dentro del estado
			const animationConfig = currentStateObj?.animations.find(
				(anim) =>
					anim.name === name || resolveAnimationName(anim.name) === resolvedName
			);

			// Determinar si debe hacer loop
			const shouldLoop = animationConfig?.loop ?? false; // default a false si no se especifica

			// Determinar la transición a usar
			const transitionToUse = determineTransition(name, transition);

			// ✅ Track looped animations to prevent false "finished" events
			if (shouldLoop) {
				loopedAnimationsRef.current.add(resolvedName);
			} else {
				loopedAnimationsRef.current.delete(resolvedName);
			}

			// ✅ Configure loop settings BEFORE transition
			toAction.setLoop(
				shouldLoop ? LoopRepeat : LoopOnce,
				shouldLoop ? Infinity : 1
			);
			// ✅ Important: Prevent clampWhenFinished for looped animations
			toAction.clampWhenFinished = !shouldLoop;

			// Realizar transición
			if (transitionToUse && currentActionRef.current) {
				performTransition(
					currentActionRef.current,
					toAction,
					transitionToUse,
					() => {
						currentActionRef.current = toAction;
						setCurrentAnimation(resolvedName);
						notifyListeners();
					}
				);
			} else {
				// Sin transición - reproducción directa
				if (currentActionRef.current) {
					currentActionRef.current.setEffectiveWeight(0);
				}

				toAction.reset();
				toAction.setEffectiveTimeScale(timeScaleRef.current);
				toAction.setEffectiveWeight(1);
				toAction.play();

				currentActionRef.current = toAction;
				setCurrentAnimation(resolvedName);
				notifyListeners();
			}
		},
		[
			resolveAnimationName,
			actions,
			getState,
			currentState,
			determineTransition,
			names,
			performTransition,
			notifyListeners,
		]
	);

	// Transicionar a un nuevo estado
	const transitionTo = useCallback(
		(stateName: string, transition?: AnimationTransition) => {
			const targetState = getState(stateName);
			if (!targetState) {
				console.warn(`State "${stateName}" not found`);
				return;
			}

			// Verificar si la transición está permitida
			const currentStateObj = getState(currentState);
			const allowedTransition = currentStateObj?.transitions[stateName];

			if (!allowedTransition && !transition) {
				console.warn(
					`Transition from "${currentState}" to "${stateName}" not allowed`
				);
				return;
			}

			// Usar la transición proporcionada o la definida en el graph
			const transitionToUse = transition || allowedTransition;

			// ✅ Save previous state before transitioning (for recovery after interrupts)
			// Don't save if transitioning to the same state
			if (currentState !== stateName) {
				previousStateRef.current = currentState;
			}

			// Cambiar de estado
			setCurrentState(stateName);

			// Reproducir animación por defecto del nuevo estado si está configurada
			if (targetState.defaultAnimation && targetState.playOnEnter !== false) {
				play(targetState.defaultAnimation, transitionToUse);
			}

			notifyListeners();
		},
		[currentState, getState, play, notifyListeners]
	);

	// Control básico de animación
	const pause = useCallback(() => {
		if (currentActionRef.current) {
			currentActionRef.current.paused = true;
			setIsPlaying(false);
		}
	}, []);

	const resume = useCallback(() => {
		if (currentActionRef.current) {
			currentActionRef.current.paused = false;
			setIsPlaying(true);
		}
	}, []);

	const stop = useCallback(() => {
		if (currentActionRef.current) {
			currentActionRef.current.stop();
			currentActionRef.current = null;
			setCurrentAnimation(null);
			setIsPlaying(false);
			notifyListeners();
		}
	}, [notifyListeners]);

	const setSpeed = useCallback((speed: number) => {
		timeScaleRef.current = speed;
		if (currentActionRef.current) {
			currentActionRef.current.timeScale = speed;
		}
	}, []);

	// Getters
	const getCurrentState = useCallback(() => currentState, [currentState]);
	const getCurrentPlayingStatus = useCallback(() => isPlaying, [isPlaying]);
	const getCurrentAnimation = useCallback(
		() => currentAnimation,
		[currentAnimation]
	);
	// ✅ Expose previous state for recovery logic
	const getPreviousState = useCallback(() => previousStateRef.current, []);

	// Sistema de suscripción
	const subscribe = useCallback(
		(listener: (state: string, animation: string | null) => void) => {
			listenersRef.current.add(listener);
			return () => {
				listenersRef.current.delete(listener);
			};
		},
		[]
	);

	// useEffect de inicialización - play initialState once on mount if autoplay is enabled
	useEffect(() => {
		const initialState = graph.states[graph.initialState];
		// Check graph.autoplay (defaults to false) and state's playOnEnter
		if (
			graph.autoplay !== false &&
			initialState?.defaultAnimation &&
			initialState.playOnEnter !== false
		) {
			// Use stable reference to avoid re-triggering on play dependency changes
			const initialAnimation = initialState.defaultAnimation;
			const timeoutId = setTimeout(() => {
				play(initialAnimation);
			}, 0);
			return () => clearTimeout(timeoutId);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []); // Empty deps - only run once on mount

	// Manejar fin de animación
	const handleFinished = useCallback(
		(e: { action: AnimationAction }) => {
			const action = e.action;
			const finishedClipName = action.getClip().name;

			// ✅ DEBUG: Log all finished events
			// console.log(`[handleFinished] Animation finished: ${finishedClipName}`);

			// ✅ Check if this animation should be looped
			// If so, it's a false "finished" event - just restart the loop
			if (loopedAnimationsRef.current.has(finishedClipName)) {
				// ✅ Restart the looped animation instead of transitioning away
				// console.log(`[handleFinished] Restarting looped animation: ${finishedClipName}`);
				action.reset();
				action.setLoop(LoopRepeat, Infinity);
				action.clampWhenFinished = false;
				action.play();
				return;
			}

			// ✅ Skip if we're currently transitioning
			if (isTransitioningRef.current) {
				// console.log(`[handleFinished] Skipping - transition in progress`);
				return;
			}

			// ✅ Skip if this isn't the current action (race condition protection)
			if (currentActionRef.current !== action) {
				// console.log(`[handleFinished] Skipping - not current action`);
				return;
			}

			const currentStateObj = getState(currentState);

			// ✅ Si la animación que terminó NO es la default del estado, retornar a default
			if (currentStateObj?.defaultAnimation) {
				const defaultClipName = resolveAnimationName(
					currentStateObj.defaultAnimation
				);

				if (finishedClipName !== defaultClipName) {
					// console.log(`[handleFinished] Returning to default: ${defaultClipName}`);
					play(currentStateObj.defaultAnimation);
					return;
				}
			}

			// ✅ Animation finished and it's the default animation for this state
			// Check if we should return to previous state (e.g., after attacking while running)
			// Only do this for states that are meant to be transient (like "attacking")
			const isTransientState = currentState === "attacking" || currentState === "dying";

			if (isTransientState && previousStateRef.current !== currentState) {
				// ✅ Return to previous movement state after transient action completes
				const previousStateObj = getState(previousStateRef.current);
				if (previousStateObj?.defaultAnimation) {
					// console.log(`[handleFinished] Returning to previous state: ${previousStateRef.current}`);
					transitionTo(previousStateRef.current);
					return;
				}
			}

			// ✅ For non-transient states, stay in current state with default animation
			// Just notify listeners that we're still here
			// console.log(`[handleFinished] Staying in state: ${currentState}`);
			setCurrentAnimation(finishedClipName);
			notifyListeners();
		},
		[currentState, getState, notifyListeners, play, resolveAnimationName, transitionTo]
	);

	useEffect(() => {
		if (!mixer) return;

		mixer.addEventListener("finished", handleFinished);
		return () => mixer.removeEventListener("finished", handleFinished);
	}, [mixer, handleFinished]);

	return {
		play,
		transitionTo,
		getCurrentState,
		getCurrentAnimation,
		getCurrentPlayingStatus,
		pause,
		resume,
		stop,
		setSpeed,
		subscribe,
		// ✅ Expose previous state getter for external control recovery
		getPreviousState,
	};
};
