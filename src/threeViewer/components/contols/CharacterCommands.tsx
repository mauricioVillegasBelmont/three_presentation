// components/controls/CharacterCommands.tsx
import { useEffect, useCallback, useState } from "react";
import { useThree } from "@react-three/fiber";

import { useSceneStore } from "threeViewer/store/scene/sceneStore";
import { useQueue } from "threeViewer/hooks/queueHook";
import { useActionResolver } from "./hooks/actionResolver";

interface CharacterCommandsProps {
	actorId: string;
	hasAnimations: boolean;
	animationControls?: Record<string, (...args: unknown[]) => unknown>;
	motionControls?: Record<string, (...args: unknown[]) => unknown>;
}

export const CharacterCommands = (props: CharacterCommandsProps) => {
	const { animationControls = {}, motionControls = {}, actorId } = props;

	const getCurrentScene = useSceneStore((state) => state.getCurrentScene);
	const currentSceneName = useSceneStore((state) => state.currentScene);

	const { characterQueue } = useActionResolver({
		animationControls,
		motionControls,
	});

	const { clock } = useThree();
	const [cancel] = useState(false);
	const { executeQueue, isRunning, stop } = useQueue(clock, cancel);

	const startAnimation = useCallback(() => {
		const currentScene = getCurrentScene();
		if (!currentScene) return;
		const queue = characterQueue(actorId, currentScene);
		if (!queue) return;
		executeQueue(queue);
	}, [actorId, characterQueue, executeQueue, getCurrentScene]);

	useEffect(() => {
		if (isRunning) return;
		startAnimation();
	}, [isRunning, startAnimation]);

	useEffect(() => {
		if (!currentSceneName) return;
		stop();
	}, [currentSceneName, stop]);

	return null;
};
