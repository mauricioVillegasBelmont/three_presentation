// hooks/animation/usePersistentAnimations.ts
// Hook for managing persistent animation weights and blending

import { useCallback, useRef } from "react";
import { AnimationAction, LoopRepeat, LoopOnce } from "three";
import type { AnimationMixer } from "three";
import { useAnimationStore } from "threeViewer/store/animationStore";

interface UsePersistentAnimationsParams {
	/** Actions map from useAnimations */
	actions: Record<string, AnimationAction | null>;
	/** Mixer from useAnimations */
	mixer: AnimationMixer | null;
	/** Current animation name */
	currentAnimation: string | null;
	/** Is animation paused */
	isPaused: boolean;
	/** Resolve animation name */
	resolveAnimationName: (name: string) => string | null;
	/** Actor ID for store access */
	actorId: string;
}

interface UsePersistentAnimationsReturn {
	/** Update weights for all persistent animations (manual trigger) */
	updatePersistentWeights: () => void;
	/** Ref to track persistent animation weights */
	persistentWeightsRef: React.MutableRefObject<Map<string, number>>;
}

/**
 * Hook for managing persistent animation weights and blending
 *
 * Persistent animations are layered on top of the main animation:
 * - hold_weapon: character holds weapon while walking/running
 * - carry_object: character carries object while moving
 * - injured: applies limp while walking/running
 *
 * IMPORTANT: This hook does NOT auto-update weights.
 * Call updatePersistentWeights() manually after adding/removing persistent animations.
 *
 * Features:
 * - Weight blending (persistent + main = 1.0)
 * - Loop/replay configuration
 * - Manual weight update (no auto-effect)
 */
export const usePersistentAnimations = ({
	actions,
	mixer,
	currentAnimation,
	isPaused,
	resolveAnimationName,
	actorId,
}: UsePersistentAnimationsParams): UsePersistentAnimationsReturn => {
	const persistentWeightsRef = useRef<Map<string, number>>(new Map());

	/**
	 * Update weights for all persistent animations
	 * Manual trigger - call after adding/removing persistent animations
	 *
	 * Algorithm:
	 * 1. Reset all action weights to 0
	 * 2. Apply persistent animation weights (default 0.3 each)
	 * 3. Apply main animation with remaining weight (1 - sum of persistent)
	 */
	const updatePersistentWeights = useCallback(() => {
		if (!mixer) return;

		// Read persistent animations from store directly (not from props)
		const persistentAnimations =
			useAnimationStore.getState().actors[actorId]?.persistentAnimations ?? [];

		// Reset all weights to 0
		Object.values(actions).forEach((action) => {
			if (action) {
				action.setEffectiveWeight(0);
			}
		});

		// Apply persistent animation weights
		persistentAnimations.forEach((persistent) => {
			const animName = resolveAnimationName(persistent.animation);
			if (animName && actions[animName]) {
				const action = actions[animName];
				const weight = persistent.weight || 0.3;

				action.reset();
				action.setEffectiveWeight(weight);
				action.play();

				// Configure loop behavior
				// replay=false means one-shot that holds final pose
				if (persistent.replay === false) {
					action.loop = LoopOnce;
					action.clampWhenFinished = true;
				} else {
					action.loop = LoopRepeat;
					action.clampWhenFinished = false;
				}

				persistentWeightsRef.current.set(animName, weight);
			}
		});

		// Apply current animation with remaining weight
		if (currentAnimation) {
			const animName = resolveAnimationName(currentAnimation);
			if (animName && actions[animName]) {
				const action = actions[animName];
				const persistentWeight = Array.from(
					persistentWeightsRef.current.values()
				).reduce((sum, w) => sum + w, 0);
				const mainWeight = Math.max(0, 1 - persistentWeight);

				action.setEffectiveWeight(mainWeight);

				if (!isPaused) {
					action.play();
				}
			}
		}
	}, [
		actions,
		mixer,
		currentAnimation,
		resolveAnimationName,
		isPaused,
		actorId,
	]);

	return {
		updatePersistentWeights,
		persistentWeightsRef,
	};
};
