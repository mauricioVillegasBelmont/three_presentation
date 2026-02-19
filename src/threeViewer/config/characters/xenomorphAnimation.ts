// config/characterAnimations.ts
// import { Easing } from "threeViewer/utils/easing";
import type { AnimationGraph } from "threeViewer/types/animation.types";

// Definir el graph de animaciones para un personaje
// export const xenomorphAnimationGraphSimple: AnimationGraph = {
export const xenomorphAnimationGraph: AnimationGraph = {
	initialState: "idle",
	autoplay: true,
	aliases: {
		attack_1: "alien_xenos_drone_SK_Xenos_Drone_skeleton|attack1",
		attack_2: "alien_xenos_drone_SK_Xenos_Drone_skeleton|attack2",
		die: "alien_xenos_drone_SK_Xenos_Drone_skeleton|die",
		idle: "alien_xenos_drone_SK_Xenos_Drone_skeleton|idle",
		kill_1: "alien_xenos_drone_SK_Xenos_Drone_skeleton|kill1",
		kill_2: "alien_xenos_drone_SK_Xenos_Drone_skeleton|kill2",
		run: "alien_xenos_drone_SK_Xenos_Drone_skeleton|run1",
		walk: "alien_xenos_drone_SK_Xenos_Drone_skeleton|walk",
	},

	states: {
		idle: {
			name: "Idle",
			animations: [{ name: "idle", loop: true }],
			transitions: {
				walking: { duration: 0.3 },
				running: { duration: 0.2 },
				attacking: { duration: 0.1 },
				dying: { duration: 0.2 },
			},
			defaultAnimation: "idle",
			playOnEnter: true,
		},

		walking: {
			name: "Walking",
			animations: [{ name: "walk", loop: true }],
			transitions: {
				idle: { duration: 0.3 },
				running: { duration: 0.2 },
				attacking: { duration: 0.15 },
				dying: { duration: 0.2 },
			},
			defaultAnimation: "walk",
			playOnEnter: true,
		},

		running: {
			name: "Running",
			animations: [{ name: "run", loop: true }],
			transitions: {
				idle: { duration: 0.25 },
				walking: { duration: 0.2 },
				attacking: { duration: 0.1 },
				dying: { duration: 0.2 },
			},
			defaultAnimation: "run",
			playOnEnter: true,
		},

		attacking: {
			name: "Attacking",
			animations: [
				{ name: "attack_1", loop: false },
				{ name: "attack_2", loop: false },
				{ name: "kill_1", loop: false },
				{ name: "kill_2", loop: false },
			],
			transitions: {
				idle: { duration: 0.2 },
				walking: { duration: 0.2 },
				running: { duration: 0.15 },
				dying: { duration: 0.2 },
			},
			defaultAnimation: "attack_1",
			playOnEnter: true,
		},

		dying: {
			name: "Dying",
			animations: [{ name: "die", loop: false }],
			transitions: {},
			defaultAnimation: "die",
			playOnEnter: true,
		},
	},
};
