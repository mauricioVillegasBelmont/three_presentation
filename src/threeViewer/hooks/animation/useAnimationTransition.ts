import { useCallback, useEffect, useRef } from "react";
import type { MutableRefObject } from "react";
import { AnimationAction, LoopRepeat, LoopOnce } from "three";
import type { EasingName } from "threeViewer/types/animation/index.ts";
// hooks/animation/useAnimationTransition.ts
// Hook for handling animation transitions and cross-fading

import type { AnimationItem, StateItemConfig } from "threeViewer/types";
import { Easing } from "threeViewer/utils/easing";

interface UseAnimationTransitionParams {
	currentStateConfig: StateItemConfig | null;
	isPlaying: boolean;
	isPaused: boolean;
	onTransitionComplete?: () => void;
}

interface UseAnimationTransitionReturn {
	performTransition: (
		fromAction: AnimationAction | null,
		toAction: AnimationAction,
		toActionConfig: Required<AnimationItem>,
	) => void;
	isTransitioningRef: React.MutableRefObject<boolean>;
}

interface UseAnimationTransitionReturn {
	/** Execute transition between animations */
	performTransition: (
		fromAction: AnimationAction | null,
		toAction: AnimationAction,
		toActionConfig: Required<AnimationItem>,
	) => void;

	/** Check if currently transitioning */
	isTransitioningRef: MutableRefObject<boolean>;
}

interface TransitionConfigInput {
	duration?: number;
	easing?: string;
}

interface NormalizedTransition {
	duration: number;
	easing: EasingName;
}

const DEFAULT_TRANSITION: NormalizedTransition = {
	duration: 0.2,
	easing: "linear",
};

const isEasingName = (value?: string): value is EasingName => {
	return Boolean(value && value in Easing);
};

const normalizeTransition = (
	value?: TransitionConfigInput,
): NormalizedTransition => {
	const duration =
		typeof value?.duration === "number" &&
		Number.isFinite(value.duration) &&
		value.duration >= 0
			? value.duration
			: DEFAULT_TRANSITION.duration;

	const easing = isEasingName(value?.easing)
		? value.easing
		: DEFAULT_TRANSITION.easing;

	return {
		duration,
		easing,
	};
};

const configureTargetAction = (
	action: AnimationAction,
	config: Required<AnimationItem>,
) => {
	// if(config.time)
	const shouldLoop = config.loop ?? false;
	action.setLoop(shouldLoop ? LoopRepeat : LoopOnce, shouldLoop ? Infinity : 1);
	action.zeroSlopeAtEnd = true;
	action.zeroSlopeAtStart = true;
	action.clampWhenFinished = !shouldLoop;
	action.setEffectiveTimeScale(config.timeScale ?? 1);
};

/**
 * Hook for handling animation transitions with cross-fading.
 *
 * Features:
 * - Smooth cross-fade between animations
 * - Configurable duration and easing
 * - Instant transitions when duration is 0
 * - Proper loop/one-shot configuration
 * - Cancels pending transition frames on unmount or new transition
 */
export const useAnimationTransition = ({
	currentStateConfig,
	isPlaying,
	isPaused,
	onTransitionComplete,
}: UseAnimationTransitionParams): UseAnimationTransitionReturn => {
	const isTransitioningRef = useRef<boolean>(false);
	const frameIdRef = useRef<number | null>(null);

	// Keep latest callback without forcing performTransition to re-create constantly.
	const onTransitionCompleteRef = useRef(onTransitionComplete);

	useEffect(() => {
		onTransitionCompleteRef.current = onTransitionComplete;
	}, [onTransitionComplete]);

	const cancelTransition = useCallback(() => {
		if (frameIdRef.current !== null) {
			cancelAnimationFrame(frameIdRef.current);
			frameIdRef.current = null;
		}

		isTransitioningRef.current = false;
	}, []);

	// Cleanup on unmount.
	useEffect(() => {
		return () => {
			cancelTransition();
		};
	}, [cancelTransition]);

	const performTransition = useCallback(
		(
			fromAction: AnimationAction | null,
			toAction: AnimationAction,
			toActionConfig: Required<AnimationItem>,
		) => {
			const stateName = String(toActionConfig.state);
			const targetWeight = toActionConfig.weight ?? 1;

			const transitions = currentStateConfig?.transitions as
				| Record<string, TransitionConfigInput>
				| undefined;

			const transition = normalizeTransition(transitions?.[stateName]);
			const canAnimate = isPlaying && !isPaused;
			// console.log(AnimationAction, toActionConfig);
			// Cancel any previous in-flight transition.
			cancelTransition();

			configureTargetAction(toAction, toActionConfig);

			const finishInstantTransition = () => {
				fromAction?.setEffectiveWeight(0);

				toAction.reset();
				toAction.setEffectiveWeight(targetWeight);

				if (canAnimate) {
					toAction.play();
				}

				onTransitionCompleteRef.current?.();
			};

			// Instant transition or no source action to fade from.
			if (!fromAction || transition.duration <= 0 || !canAnimate) {
				finishInstantTransition();
				return;
			}

			// TypeScript narrowing helper.
			const sourceAction = fromAction;

			isTransitioningRef.current = true;

			toAction.reset();
			toAction.setEffectiveWeight(0);
			toAction.play();

			const easingFn = Easing[transition.easing] ?? Easing.linear;
			const startTime = performance.now();

			const animateTransition = () => {
				const now = performance.now();
				const elapsed = (now - startTime) / 1000;
				const progress = Math.min(elapsed / transition.duration, 1);
				const easedProgress = easingFn(progress);

				sourceAction.setEffectiveWeight(1 - easedProgress);
				toAction.setEffectiveWeight(easedProgress * targetWeight);

				if (progress < 1) {
					frameIdRef.current = requestAnimationFrame(animateTransition);
					return;
				}

				// Complete transition.
				sourceAction.setEffectiveWeight(0);
				toAction.setEffectiveWeight(targetWeight);

				frameIdRef.current = null;
				isTransitioningRef.current = false;

				onTransitionCompleteRef.current?.();
			};

			frameIdRef.current = requestAnimationFrame(animateTransition);
		},
		[currentStateConfig, isPlaying, isPaused, cancelTransition],
	);

	return {
		performTransition,
		isTransitioningRef,
	};
};
