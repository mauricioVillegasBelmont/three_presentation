// components/controls/KeyboardController.tsx
import { useEffect } from "react";
// import * as THREE from "three";
import { useActorStore } from "threeViewer/store/actor/actorStore";

export const KeyboardController = ({ actorId }: { actorId: string }) => {
	const state = useActorStore((state) => state);

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			console.log(actorId, state.actors[actorId]);
			if (e.key === "w" || e.key === "ArrowUp") {
				// setMovementIntent(actorId, {
				// 	direction: new THREE.Vector3(0, 0, -1),
				// 	speed: 1.0,
				// 	active: true,
				// });
				// transitionTo(actorId, "run");
			} else if (e.key === "s" || e.key === "ArrowDown") {
				// setMovementIntent(actorId, {
				// 	direction: new THREE.Vector3(0, 0, 1),
				// 	speed: 1.0,
				// 	active: true,
				// });
				// transitionTo(actorId, "walk");
			} else if (e.key === "a" || e.key === "ArrowLeft") {
				// setMovementIntent(actorId, {
				// 	direction: new THREE.Vector3(-1, 0, 0),
				// 	speed: 1.0,
				// 	active: true,
				// });
				// transitionTo(actorId, "run");
			} else if (e.key === "d" || e.key === "ArrowRight") {
				// setMovementIntent(actorId, {
				// 	direction: new THREE.Vector3(1, 0, 0),
				// 	speed: 1.0,
				// 	active: true,
				// });
				// transitionTo(actorId, "run");
			} else if (e.key === "1") {
				// setMovementIntent(actorId, {
				// 	direction: new THREE.Vector3(0, 0, 0),
				// 	speed: 1.0,
				// 	active: false,
				// });
				// transitionTo(actorId, "attack_1");
			} else if (e.key === "2") {
				// setMovementIntent(actorId, {
				// 	direction: new THREE.Vector3(0, 0, 0),
				// 	speed: 1.0,
				// 	active: false,
				// });
				// transitionTo(actorId, "attack_2");
			}
		};

		const handleKeyUp = (e: KeyboardEvent) => {
			if (
				[
					"w",
					"a",
					"s",
					"d",
					"ArrowUp",
					"ArrowDown",
					"ArrowLeft",
					"ArrowRight",
				].includes(e.key)
			) {
				// setMovementIntent(actorId, {
				// 	direction: new THREE.Vector3(0, 0, 0),
				// 	speed: 0,
				// 	active: false,
				// });
				// transitionTo(actorId, "idle");
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		window.addEventListener("keyup", handleKeyUp);
		return () => {
			window.removeEventListener("keydown", handleKeyDown);
			window.removeEventListener("keyup", handleKeyUp);
		};
	}, [actorId, state]);

	return null; // Este componente no renderiza nada, solo envía comandos
};
