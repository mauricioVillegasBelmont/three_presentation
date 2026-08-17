import { useCallback } from "react";
import type { RefObject } from "react";

import type {
	Scene,
	CameraAction,
	CameraMotionActions,
} from "threeViewer/store/scene/sceneStore";

import type { QueueItem } from "threeViewer/hooks/queueHook";
import type { CameraControls, CameraControlsImpl } from "@react-three/drei";

export interface useActionResolverProps {
	cameraRef: RefObject<CameraControlsImpl>;
}

export const useActionResolver = ({ cameraRef }: useActionResolverProps) => {
	const cameraQueue = useCallback(
		(cameraId: string, scene: Scene) => {
			const camera = scene.cameras[cameraId];
			if (!camera || !camera.actions.length) return null;

			const queue: QueueItem[] = [[() => {}, camera.timeStart || 0]];
			const validKeys = [
				"setPosition",
				"setTarget",
				"moveTo",
				"setLookAt",
				"lerpLookAt",
				"rotate",
				"truck",
				"dolly",
				"zoom",
			];

			camera.actions.forEach((action: CameraAction) => {
				if (action.delay && action.delay > 0)
					queue.push([() => {}, action.delay || 0]);
				const queueItem = [
					(motionActions: CameraMotionActions) => {
						Object.entries(motionActions).forEach(([key, value]) => {
							if (
								!cameraRef ||
								!cameraRef.current ||
								!validKeys.includes(key) ||
								!Array.isArray(value) ||
								!value.length
							)
								return;
							const methodKey = key as keyof CameraControls;
							if (typeof cameraRef.current[methodKey] === "function") {
								const tupleArgs = [...value] as unknown[];
								(cameraRef.current[methodKey] as (...args: unknown[]) => void)(
									...tupleArgs,
								);
							}
						});
					},
					action.duration || 0,
					[action.motion || {}],
				] as QueueItem;

				queue.push(queueItem);
			});
			return queue;
		},
		[cameraRef],
	);
	return {
		cameraQueue,
	};
};
