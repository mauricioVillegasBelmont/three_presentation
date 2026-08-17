import { useCallback, useEffect, useRef } from "react";

import type {
	AnimationActions,
	MotionActions,
	CharacterAction,
	Scene,
} from "threeViewer/store/scene/sceneStore";

import type { QueueItem } from "threeViewer/hooks/queueHook";

export interface useActionResolverProps {
	animationControls: Record<string, (...args: unknown[]) => unknown>;
	motionControls: Record<
		string,
		boolean | null | ((...args: unknown[]) => unknown)
	>;
}

export const useActionResolver = ({
	animationControls = {},
	motionControls = {},
}: useActionResolverProps) => {
	const animationControlsRef = useRef(animationControls);
	const motionControlsRef = useRef(motionControls);

	useEffect(() => {
		animationControlsRef.current = animationControls;
		motionControlsRef.current = motionControls;
	}, [animationControls, motionControls]);

	const characterQueue = useCallback((actorId: string, scene: Scene) => {
		if (!scene) return null;
		const character = scene.characters[actorId];
		if (!character || !character.actions.length) return null;

		const queue: QueueItem[] = [[() => {}, character.timeStart || 0]];
		character.actions.forEach((action: CharacterAction) => {
			if (action.delay && action.delay > 0)
				queue.push([() => {}, action.delay || 0]);

			const queueItem = [
				(animationActons: AnimationActions, motionActions: MotionActions) => {
					const currentAnimationControls = animationControlsRef.current;
					const currentMotionControls = motionControlsRef.current;

					if (animationActons) {
						Object.entries(animationActons).forEach(([key, value]) => {
							const fn = currentAnimationControls[key];

							if (typeof fn === "function") {
								fn(...(value as unknown[]));
							}
						});
					}
					if (motionActions) {
						Object.entries(motionActions).forEach(([key, value]) => {
							const fn = currentMotionControls[key];

							if (typeof fn === "function") {
								fn(...(value as unknown[]));
							}
						});
					}
				},
				action.duration || 0,
				[action.animation, action.motion],
			] as QueueItem;
			queue.push(queueItem);
		});

		return queue;
	}, []);
	return {
		characterQueue,
	};
};
