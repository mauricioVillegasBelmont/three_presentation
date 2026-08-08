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
	// const { transitionTo, play } = animationControls;
	const getCurrentScene = useSceneStore((state) => state.getCurrentScene);

	const { characterQueue } = useActionResolver({
		animationControls,
		motionControls,
	});

	const { clock } = useThree();
	const [cancel, setCancel] = useState(false);
	const { executeQueue, isRunning, count } = useQueue(clock, cancel);
	const scene = getCurrentScene();

	const startAnimation = useCallback(() => {
		if (!scene) return;
		const queue = characterQueue(actorId, scene);
		if (!queue) return;
		executeQueue(queue);
	}, [scene, characterQueue, actorId, executeQueue]);

	useEffect(() => {
		if (isRunning) return;
		startAnimation();
	}, [count, isRunning, startAnimation]);

	return null;
};
