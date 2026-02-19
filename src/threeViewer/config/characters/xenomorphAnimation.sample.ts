// config/characterAnimations.ts
import { Easing } from "threeViewer/utils/easing";
import type { AnimationGraph } from "threeViewer/types/animation.types";

// Definir el graph de animaciones para un personaje
export const characterAnimationGraph: AnimationGraph = {
	initialState: "idle",
	states: {
		idle: {
			name: "idle",
			animations: [
				{ name: "idle", loop: true },
				{ name: "look_around", loop: false, transition: { duration: 0.3 } },
			],
			transitions: {
				walking: { duration: 0.2, easing: Easing.easeInOut },
				running: { duration: 0.15, easing: Easing.easeOut },
				jumping: { duration: 0.1 },
				attacking: { duration: 0.1 },
			},
			defaultAnimation: "idle",
			playOnEnter: true,
		},
		walking: {
			name: "walking",
			animations: [
				{ name: "walk", loop: true },
				{ name: "walk_backwards", loop: true },
			],
			transitions: {
				idle: { duration: 0.2, easing: Easing.easeInOut },
				running: { duration: 0.3, easing: Easing.easeOut },
				jumping: { duration: 0.15 },
			},
			defaultAnimation: "walk",
			playOnEnter: true,
		},
		running: {
			name: "running",
			animations: [{ name: "run", loop: true }],
			transitions: {
				idle: { duration: 0.25, easing: Easing.easeIn },
				walking: { duration: 0.2, easing: Easing.easeOut },
				sliding: { duration: 0.2 },
			},
			defaultAnimation: "run",
			playOnEnter: true,
		},
		jumping: {
			name: "jumping",
			animations: [
				{ name: "jump_start", loop: false, transition: { duration: 0.1 } },
				{ name: "jump_loop", loop: true },
				{ name: "jump_land", loop: false },
			],
			transitions: {
				idle: { duration: 0.15 },
				walking: { duration: 0.15 },
				running: { duration: 0.15 },
			},
			defaultAnimation: "jump_start",
			playOnEnter: true,
		},
		attacking: {
			name: "attacking",
			animations: [
				{ name: "attack_1", loop: false },
				{ name: "attack_2", loop: false },
				{ name: "attack_combo", loop: false },
			],
			transitions: {
				idle: { duration: 0.2 },
				walking: { duration: 0.2 },
			},
			defaultAnimation: "attack_1",
			playOnEnter: true,
		},
	},
};
