import { useCallback, useEffect, useRef, useState } from "react";
import { useThree } from "@react-three/fiber";
import { CameraControls, CameraControlsImpl } from "@react-three/drei";

import { useSceneStore } from "threeViewer/store/scene/sceneStore";

import { useActionResolver } from "./hooks/actionResolver";

// import { useControls, button, buttonGroup, folder } from "leva";
import { useQueue } from "threeViewer/hooks/queueHook";

export interface CameraInstanceProps {
	cameraId: string;
}

export const CameraInstance = (props: CameraInstanceProps) => {
	const { cameraId } = props;
	const cameraRef = useRef<CameraControlsImpl>(null!);

	const getCurrentScene = useSceneStore((state) => state.getCurrentScene);
	const currentSceneName = useSceneStore((state) => state.currentScene);

	const { clock } = useThree();
	const [cancel] = useState(false);

	const { executeQueue, isRunning, stop } = useQueue(clock, cancel);
	const { cameraQueue } = useActionResolver({ cameraRef });

	const startAnimation = useCallback(() => {
		const currentScene = getCurrentScene();
		if (!currentScene) return;
		const queue = cameraQueue(cameraId, currentScene);
		if (!queue) return;
		executeQueue(queue);
	}, [getCurrentScene, cameraQueue, cameraId, executeQueue]);

	useEffect(() => {
		if (isRunning) return;
		startAnimation();
	}, [isRunning, startAnimation]);

	useEffect(() => {
		if (!currentSceneName) return;
		stop();
	}, [currentSceneName, stop]);

	return <CameraControls ref={cameraRef} makeDefault />;
};
