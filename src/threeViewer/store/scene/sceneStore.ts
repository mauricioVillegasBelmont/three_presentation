import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

// Tipos de scripts disponibles
export type CharacterScriptType =
	| "idle"
	| "walk"
	| "run"
	| "jump"
	| "talk"
	| "custom";
export type CameraScriptType =
	| "orbit"
	| "follow"
	| "static"
	| "cinematic"
	| "custom";
// type motionTriger = "setPosition" | "setRotation" | "setScale";
// type Easing = string | [number, number, number, number];

export interface AnimationActions {
	trasitionTo?: string | [string, Record<string, unknown>];
	setSpeed?: number;
	play?: boolean;
	pause?: boolean;
	resume?: boolean;
	stop?: boolean;
}

export interface MotionActions {
	setPosition?: [[number, number, number], Record<string, unknown>];
	setRotation?: [[number, number, number], Record<string, unknown>];
	setScale?: [[number, number, number], Record<string, unknown>];
}

export type CameraActionsTuple = [...number[], boolean];
export interface CameraMotionActions {
	setPosition?: [number, number, number, boolean] | (number | boolean)[];
	setTarget?: [number, number, number, boolean] | (number | boolean)[];
	truck?: [number, number, boolean] | (number | boolean)[];
	dolly?: [number, boolean] | (number | boolean)[];
	zoom?: [number, boolean] | (number | boolean)[];
}
interface Action {
	duration: number;
	delay?: number;
	// easing?: Easing;
}

export interface CharacterAction extends Action {
	animation?: AnimationActions;
	motion?: MotionActions;
}

export interface CameraAction extends Action {
	motion?: CameraMotionActions;
}

export interface CharacterScript {
	type: string;
	timeStart: number;
	actions: CharacterAction[];
	onComplete?: Record<string, string>;
}

export interface CameraScript {
	type: string;
	default: boolean;
	timeStart: number;
	actions: CameraAction[];
	onComplete?: Record<string, string>;
}

export interface Scene {
	cameras: Record<string, CameraScript>;
	characters: Record<string, CharacterScript>;
	onComplete: Record<string, string>;
	metadata?: {
		version?: string;
		createdAt?: string;
		updatedAt?: string;
		description?: string;
	};
}

export interface SceneStore {
	scenes: Record<string, Scene>;
	currentScene: string | null;
	getCurrentScene: () => Scene | null;
	setCurrentScene: (sceneName: string) => void;

	addScene: (sceneName: string, scene: Scene) => void;
	addScenesFile: (scenesFile: Record<string, Scene>) => void;
	getScene: (sceneName: string) => Scene | null;
	updateScene: (sceneName: string, scene: Partial<Scene>) => void;
	removeScene: (sceneName: string) => void;
	clearScenes: () => void;
	listScenes: () => string[];
}
export const useSceneStore = create<SceneStore>()(
	persist(
		(set, get) => ({
			scenes: {},
			currentScene: null,

			getCurrentScene: () => {
				const state = get();
				const sceneId = state.currentScene;
				if (!sceneId) return null;
				return state.scenes[sceneId] || null;
			},
			setCurrentScene: (sceneName: string) => {
				set(() => ({
					currentScene: sceneName,
				}));
			},

			addScene: (sceneName: string, scene: Scene) => {
				set((state) => ({
					scenes: {
						...state.scenes,
						[sceneName]: {
							...scene,
							metadata: {
								version: "1.0.0",
								createdAt: new Date().toISOString(),
								updatedAt: new Date().toISOString(),
								...scene.metadata,
							},
						},
					},
				}));
			},

			addScenesFile: (scenesFile: Record<string, Scene>) => {
				const newScenes: Record<string, Scene> = {};
				Object.entries(scenesFile).forEach(([name, scene]) => {
					newScenes[name] = scene;
					newScenes[name].metadata = {
						version: "1.0.0",
						createdAt: new Date().toISOString(),
						updatedAt: new Date().toISOString(),
						...scene.metadata,
					};
				});
				set((state) => ({
					scenes: {
						...state.scenes,
						...newScenes,
					},
				}));
			},

			getScene: (sceneName: string) => {
				const state = get();
				return state.scenes[sceneName] || null;
			},

			updateScene: (sceneName: string, scene: Partial<Scene>) => {
				set((state) => {
					const existingScene = state.scenes[sceneName];
					if (!existingScene) {
						console.warn(`Scene "${sceneName}" not found`);
						return state;
					}

					return {
						scenes: {
							...state.scenes,
							[sceneName]: {
								...existingScene,
								...scene,
								characters: scene.characters
									? {
											...existingScene.characters,
											...scene.characters,
										}
									: existingScene.characters,
								cameras: scene.cameras
									? {
											...existingScene.cameras,
											...scene.cameras,
										}
									: existingScene.cameras,
								onComplete: scene.onComplete
									? {
											...existingScene.onComplete,
											...scene.onComplete,
										}
									: existingScene.onComplete,
								metadata: scene.metadata
									? {
											...existingScene.metadata,
											...scene.metadata,
											updatedAt: new Date().toISOString(),
										}
									: existingScene.metadata,
							},
						},
					};
				});
			},

			removeScene: (sceneName: string) => {
				set((state) => {
					// eslint-disable-next-line @typescript-eslint/no-unused-vars
					const { [sceneName]: _, ...remainingScenes } = state.scenes;
					return {
						scenes: remainingScenes,
					};
				});
			},

			clearScenes: () => {
				set({ scenes: {}, currentScene: null });
			},

			listScenes: () => {
				const state = get();
				return Object.keys(state.scenes);
			},
			// Nuevos métodos basados en type
			getCharactersByType: (
				sceneName: string,
				type?: CharacterScriptType | string,
			) => {
				const scene = get().getScene(sceneName);
				if (!scene) return {};

				if (!type) return scene.characters;

				return Object.fromEntries(
					Object.entries(scene.characters).filter(
						// eslint-disable-next-line @typescript-eslint/no-unused-vars
						([_, script]) => script.type === type,
					),
				);
			},

			getCamerasByType: (
				sceneName: string,
				type?: CameraScriptType | string,
			) => {
				const scene = get().getScene(sceneName);
				if (!scene) return {};

				if (!type) return scene.cameras;

				return Object.fromEntries(
					Object.entries(scene.cameras).filter(
						// eslint-disable-next-line @typescript-eslint/no-unused-vars
						([_, script]) => script.type === type,
					),
				);
			},

			getDefaultCamera: (sceneName: string) => {
				const scene = get().getScene(sceneName);
				if (!scene) return null;

				const defaultCamera = Object.entries(scene.cameras).find(
					// eslint-disable-next-line @typescript-eslint/no-unused-vars
					([_, script]) => script.default === true,
				);

				return defaultCamera ? defaultCamera[0] : null;
			},

			addCharacterScript: (
				sceneName: string,
				characterId: string,
				script: CharacterScript,
			) => {
				set((state) => {
					const existingScene = state.scenes[sceneName];
					if (!existingScene) {
						console.warn(`Scene "${sceneName}" not found`);
						return state;
					}

					return {
						scenes: {
							...state.scenes,
							[sceneName]: {
								...existingScene,
								characters: {
									...existingScene.characters,
									[characterId]: script,
								},
								metadata: {
									...existingScene.metadata,
									updatedAt: new Date().toISOString(),
								},
							},
						},
					};
				});
			},

			addCameraScript: (
				sceneName: string,
				cameraId: string,
				script: CameraScript,
			) => {
				set((state) => {
					const existingScene = state.scenes[sceneName];
					if (!existingScene) {
						console.warn(`Scene "${sceneName}" not found`);
						return state;
					}

					// Si este script es el default, asegurar que solo haya uno
					let updatedCameras = {
						...existingScene.cameras,
						[cameraId]: script,
					};

					if (script.default) {
						updatedCameras = Object.fromEntries(
							Object.entries(updatedCameras).map(([id, camScript]) => [
								id,
								id === cameraId ? camScript : { ...camScript, default: false },
							]),
						);
					}

					return {
						scenes: {
							...state.scenes,
							[sceneName]: {
								...existingScene,
								cameras: updatedCameras,
								metadata: {
									...existingScene.metadata,
									updatedAt: new Date().toISOString(),
								},
							},
						},
					};
				});
			},

			updateCharacterScript: (
				sceneName: string,
				characterId: string,
				script: Partial<CharacterScript>,
			) => {
				set((state) => {
					const existingScene = state.scenes[sceneName];
					if (!existingScene) {
						console.warn(`Scene "${sceneName}" not found`);
						return state;
					}

					const existingScript = existingScene.characters[characterId];
					if (!existingScript) {
						console.warn(
							`Character script "${characterId}" not found in scene "${sceneName}"`,
						);
						return state;
					}

					return {
						scenes: {
							...state.scenes,
							[sceneName]: {
								...existingScene,
								characters: {
									...existingScene.characters,
									[characterId]: {
										...existingScript,
										...script,
									},
								},
								metadata: {
									...existingScene.metadata,
									updatedAt: new Date().toISOString(),
								},
							},
						},
					};
				});
			},

			updateCameraScript: (
				sceneName: string,
				cameraId: string,
				script: Partial<CameraScript>,
			) => {
				set((state) => {
					const existingScene = state.scenes[sceneName];
					if (!existingScene) {
						console.warn(`Scene "${sceneName}" not found`);
						return state;
					}

					const existingScript = existingScene.cameras[cameraId];
					if (!existingScript) {
						console.warn(
							`Camera script "${cameraId}" not found in scene "${sceneName}"`,
						);
						return state;
					}

					const updatedScript = {
						...existingScript,
						...script,
					};

					// Si este script se está marcando como default, actualizar los demás
					let updatedCameras = {
						...existingScene.cameras,
						[cameraId]: updatedScript,
					};

					if (script.default === true) {
						updatedCameras = Object.fromEntries(
							Object.entries(updatedCameras).map(([id, camScript]) => [
								id,
								id === cameraId ? camScript : { ...camScript, default: false },
							]),
						);
					}

					return {
						scenes: {
							...state.scenes,
							[sceneName]: {
								...existingScene,
								cameras: updatedCameras,
								metadata: {
									...existingScene.metadata,
									updatedAt: new Date().toISOString(),
								},
							},
						},
					};
				});
			},

			removeCharacterScript: (sceneName: string, characterId: string) => {
				set((state) => {
					const existingScene = state.scenes[sceneName];
					if (!existingScene) {
						console.warn(`Scene "${sceneName}" not found`);
						return state;
					}
					// eslint-disable-next-line @typescript-eslint/no-unused-vars
					const { [characterId]: _, ...remainingCharacters } =
						existingScene.characters;

					return {
						scenes: {
							...state.scenes,
							[sceneName]: {
								...existingScene,
								characters: remainingCharacters,
								metadata: {
									...existingScene.metadata,
									updatedAt: new Date().toISOString(),
								},
							},
						},
					};
				});
			},

			removeCameraScript: (sceneName: string, cameraId: string) => {
				set((state) => {
					const existingScene = state.scenes[sceneName];
					if (!existingScene) {
						console.warn(`Scene "${sceneName}" not found`);
						return state;
					}
					// eslint-disable-next-line @typescript-eslint/no-unused-vars
					const { [cameraId]: _, ...remainingCameras } = existingScene.cameras;

					return {
						scenes: {
							...state.scenes,
							[sceneName]: {
								...existingScene,
								cameras: remainingCameras,
								metadata: {
									...existingScene.metadata,
									updatedAt: new Date().toISOString(),
								},
							},
						},
					};
				});
			},

			getScriptsByType: (sceneName: string, type: string) => {
				const scene = get().getScene(sceneName);
				if (!scene) return { characters: {}, cameras: {} };

				return {
					characters: Object.fromEntries(
						Object.entries(scene.characters).filter(
							// eslint-disable-next-line @typescript-eslint/no-unused-vars
							([_, script]) => script.type === type,
						),
					),
					cameras: Object.fromEntries(
						Object.entries(scene.cameras).filter(
							// eslint-disable-next-line @typescript-eslint/no-unused-vars
							([_, script]) => script.type === type,
						),
					),
				};
			},
		}),
		{
			name: "scene-storage",
			storage: createJSONStorage(() => localStorage),
			partialize: (state) => ({ scenes: state.scenes }),
		},
	),
);
