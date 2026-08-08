// hooks/animation/useAnimationEvents.ts
// Hook for handling animation events (onComplete, triggers, custom events)

import { useCallback } from "react";
import { AnimationAction, AnimationMixer } from "three";
import type { AnimationItem, StatesConfig } from "threeViewer/types";

interface UseAnimationEventsParams {
	/** Current animation config */
	currentAnimationConfig: AnimationItem | null;
	/** Current animation name */
	currentAnimation: string | null;
	/** Default animation name (for "default" transitions) */
	getDefaultAnimation: () => string | null;
	/** Previous animation name (for "prev" transitions) */
	getPreviousAnimation: () => string | null;
	/** Resolver function to get animation names */
	resolveAnimationName: (name: string) => string | null;
	/** Actions map from useAnimations */
	actions: Record<string, AnimationAction | null>;
	/** States config for finding idle state */
	states: StatesConfig;
	/** Get all animations for a state */
	getAllStateAnimations: (stateName: string) => string[] | null;
	/** Transition to animation (from parent hook) */
	transitionTo: (animation: string) => void;
	/** Set of looped animations to ignore finished events */
	loopedAnimationsRef: React.MutableRefObject<Set<string>>;
}

interface UseAnimationEventsReturn {
	/** Handle animation complete event */
	handleAnimationComplete: (completedAction: AnimationAction) => void;
	/** Subscribe to custom events */
	subscribe: (event: string, callback: (detail: unknown) => void) => () => void;
	/** Setup mixer event listener */
	setupMixerListener: (mixer: AnimationMixer | null) => void;
}

/**
 * Hook for handling animation completion events and custom triggers
 *
 * Features:
 * - onComplete.transitionTo handling (including "prev")
 * - onComplete.triggerEvent for custom events
 * - Default fallback to idle state
 * - Custom event subscription
 */
export const useAnimationEvents = ({
	currentAnimationConfig,
	currentAnimation,
	getDefaultAnimation,
	getPreviousAnimation,
	resolveAnimationName,
	actions,
	states,
	getAllStateAnimations,
	transitionTo,
	loopedAnimationsRef,
}: UseAnimationEventsParams): UseAnimationEventsReturn => {
	/**
	 * Handle animation completion (one-shot animations)
	 */
	const handleAnimationComplete = useCallback(
		(completedAction: AnimationAction) => {
			if (!currentAnimationConfig || !currentAnimation) return;

			// Find the name of the completed animation
			const completedAnimName = Object.keys(actions).find(
				(key) => actions[key] === completedAction,
			);

			// Only handle if this is the current animation
			if (completedAnimName !== resolveAnimationName(currentAnimation)) return;

			// Skip if this animation is configured to loop
			// Three.js fires "finished" event even for looped animations when they restart
			if (loopedAnimationsRef.current.has(completedAnimName)) return;

			// If animation should not loop (one-shot)
			if (!currentAnimationConfig.loop) {
				// Check if it has onComplete configuration
				if (currentAnimationConfig.onComplete) {
					// Handle transitionTo
					if (currentAnimationConfig.onComplete.transitionTo) {
						const nextAnim = currentAnimationConfig.onComplete.transitionTo;
						if (nextAnim === "prev") {
							// Return to previous animation
							const previusAnimation = getPreviousAnimation();
							if (previusAnimation) {
								transitionTo(previusAnimation);
							}
						} else if (nextAnim === "default") {
							const defaultAnimation = getDefaultAnimation();
							if (defaultAnimation) transitionTo(defaultAnimation);
						} else {
							transitionTo(nextAnim);
						}
					}

					// Handle triggerEvent
					if (currentAnimationConfig.onComplete.triggerEvent) {
						const event = new CustomEvent(
							currentAnimationConfig.onComplete.triggerEvent,
							{
								detail: { animation: currentAnimation },
							},
						);
						window.dispatchEvent(event);
					}
				} else {
					// Default behavior: return to idle state
					const idleState = Object.keys(states).find((s) =>
						s.toLowerCase().includes("idle"),
					);
					if (idleState) {
						const idleAnimations = getAllStateAnimations(idleState);
						if (idleAnimations && idleAnimations.length > 0) {
							transitionTo(idleAnimations[0]);
						}
					}
				}
			}
		},
		[
			currentAnimationConfig,
			currentAnimation,
			actions,
			resolveAnimationName,
			loopedAnimationsRef,
			getPreviousAnimation,
			transitionTo,
			getDefaultAnimation,
			states,
			getAllStateAnimations,
		],
	);

	/**
	 * Subscribe to custom events
	 */
	const subscribe = useCallback(
		(event: string, callback: (detail: unknown) => void) => {
			const handler = (e: unknown) => callback((e as CustomEvent).detail);
			window.addEventListener(event, handler);
			return () => window.removeEventListener(event, handler);
		},
		[],
	);

	/**
	 * Setup mixer event listener for finished events
	 */
	const setupMixerListener = useCallback(
		(mixer: AnimationMixer | null) => {
			if (!mixer) return;

			const handleFinishedEvent = (e: { action: AnimationAction }) => {
				handleAnimationComplete(e.action as AnimationAction);
			};

			mixer.addEventListener("finished", handleFinishedEvent);

			return () => {
				mixer.removeEventListener("finished", handleFinishedEvent);
			};
		},
		[handleAnimationComplete],
	);

	return {
		handleAnimationComplete,
		subscribe,
		setupMixerListener,
	};
};
