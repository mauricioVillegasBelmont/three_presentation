import { create } from "zustand";
import * as THREE from "three";
// import type { CameraControls as CameraControlsType } from "three-stdlib";
import type { RefObject } from "react";
import type { CameraControlsImpl } from "@react-three/drei";

export interface CameraStore {
	// Referencia al CameraControls (se inyecta desde CameraInstance)
	controlsRef: RefObject<CameraControlsImpl> | null;

	// Modo de control (quién tiene el control)
	mode: "free" | "cinematic" | "follow";

	// Acciones de registro
	registerControls: (ref: RefObject<CameraControlsImpl>) => void;
	setMode: (mode: "free" | "cinematic" | "follow") => void;

	// Comandos de movimiento (mapean directamente a CameraControls)
	setLookAt: (
		position: [number, number, number],
		target: [number, number, number],
		enableTransition?: boolean,
		duration?: number,
	) => void;

	setPosition: (
		position: [number, number, number],
		enableTransition?: boolean,
	) => void;

	setTarget: (
		target: [number, number, number],
		enableTransition?: boolean,
	) => void;

	fitToBox: (
		object: THREE.Object3D,
		enableTransition?: boolean,
		options?: { paddingTop?: number; paddingLeft?: number; duration?: number },
	) => void;

	rotate: (
		azimuthAngle: number,
		polarAngle: number,
		enableTransition?: boolean,
	) => void;

	truck: (x: number, y: number, enableTransition?: boolean) => void;
	dolly: (distance: number, enableTransition?: boolean) => void;
	zoom: (zoomValue: number, enableTransition?: boolean) => void;

	// Utilidades
	saveState: () => void;
	reset: (enableTransition?: boolean) => void;
}

export const useCameraStore = create<CameraStore>((set, get) => ({
	controlsRef: null,
	mode: "free",

	registerControls: (ref) => set({ controlsRef: ref }),
	setMode: (mode) => set({ mode }),

	setLookAt: (position, target, enableTransition = true, duration) => {
		const controls = get().controlsRef?.current;
		if (!controls) return;

		controls.setLookAt(
			position[0],
			position[1],
			position[2],
			target[0],
			target[1],
			target[2],
			enableTransition,
		);

		if (duration !== undefined) {
			// CameraControls no soporta duration directamente en setLookAt
			// Pero puedes usar smoothTime globalmente
			controls.smoothTime = duration;
		}
	},

	setPosition: (position, enableTransition = true) => {
		const controls = get().controlsRef?.current;
		if (!controls) return;

		controls.setPosition(
			position[0],
			position[1],
			position[2],
			enableTransition,
		);
	},

	setTarget: (target, enableTransition = true) => {
		const controls = get().controlsRef?.current;
		if (!controls) return;

		controls.setTarget(target[0], target[1], target[2], enableTransition);
	},

	fitToBox: (object, enableTransition = true, options = {}) => {
		const controls = get().controlsRef?.current;
		if (!controls) return;

		controls.fitToBox(object, enableTransition, {
			paddingTop: options.paddingTop ?? 0,
			paddingLeft: options.paddingLeft ?? 0,
			// duration: options.duration,
		});
	},

	rotate: (azimuthAngle, polarAngle, enableTransition = true) => {
		const controls = get().controlsRef?.current;
		if (!controls) return;

		controls.rotate(azimuthAngle, polarAngle, enableTransition);
	},

	truck: (x, y, enableTransition = true) => {
		const controls = get().controlsRef?.current;
		if (!controls) return;

		controls.truck(x, y, enableTransition);
	},

	dolly: (distance, enableTransition = true) => {
		const controls = get().controlsRef?.current;
		if (!controls) return;

		controls.dolly(distance, enableTransition);
	},

	zoom: (zoomValue, enableTransition = true) => {
		const controls = get().controlsRef?.current;
		if (!controls) return;

		controls.zoom(zoomValue, enableTransition);
	},

	saveState: () => {
		const controls = get().controlsRef?.current;
		if (!controls) return;

		controls.saveState();
	},

	reset: (enableTransition = true) => {
		const controls = get().controlsRef?.current;
		if (!controls) return;

		controls.reset(enableTransition);
	},
}));
