import { useCallback, useEffect, useRef, useState } from "react";
// import type { RefObject } from "react";
import { useThree } from "@react-three/fiber";
import { CameraControls, CameraControlsImpl } from "@react-three/drei";
import type { CameraControls as CameraControlsType } from "three-stdlib";
import { useSceneStore } from "threeViewer/store/scene/sceneStore";
// import { useCameraStore } from "threeViewer/store/cameraStore";
import { useActionResolver } from "./hooks/actionResolver";

// import { useControls, button, buttonGroup, folder } from "leva";
import { useQueue, type QueueItem } from "threeViewer/hooks/queueHook";

export const CameraInstance = () => {
	const cameraRef = useRef<CameraControlsImpl>(null!);

	const getCurrentScene = useSceneStore((state) => state.getCurrentScene);
	const { clock } = useThree();
	const [cancel, setCancel] = useState(false);
	const { executeQueue, isRunning, count } = useQueue(clock, cancel);
	const { cameraQueue } = useActionResolver({ cameraRef });
	// 			vec5: { value: [0, 2.5, 0], label: "target" },
	const currentScene = getCurrentScene();
	const startAnimation = useCallback(() => {
		if (!currentScene) return;
		const queue: QueueItem[] = cameraQueue("camera1", currentScene);
		// console.log(queue);
		executeQueue(queue);
	}, [cameraQueue, currentScene, executeQueue]);

	useEffect(() => {
		if (isRunning) return;
		startAnimation();
	}, [isRunning, startAnimation]);

	return <CameraControls ref={cameraRef} makeDefault />;
};
