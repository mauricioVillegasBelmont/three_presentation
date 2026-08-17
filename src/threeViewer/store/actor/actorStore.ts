// store/actorStore.ts
import { create } from "zustand";
import * as THREE from "three";
import type {
	ActorStore,
	ActorState,
	ActorConfig,
	ActorCommand,
	ActorAnimationSlice,
	ActorLocomotionSlice,
	ActorTimelineSlice,
	// ActorControlMode,
	// ActorTimeline,
} from "threeViewer/types";
// import type { PersistentAnimationConfig } from "threeViewer/types";
// import type { MovementIntent } from "threeViewer/types";

// ═══════════════════════════════════════════════════════════════
// HELPERS - Crear slices iniciales
// ═══════════════════════════════════════════════════════════════

const createInitialAnimationSlice = (): ActorAnimationSlice => ({
	currentAnimation: null,
	currentState: null,
	previousAnimation: null,
	previousState: null,
	persistentAnimations: [],
	isPlaying: false,
	isPaused: false,
	isTransitioning: false,
});

const createInitialLocomotionSlice = (): ActorLocomotionSlice => ({
	movementIntent: {
		direction: new THREE.Vector3(0, 0, 0),
		speed: 0,
		active: false,
	},
	pendingCommands: [],
});

const createInitialTimelineSlice = (): ActorTimelineSlice => ({
	controlMode: "IDLE",
	timeline: null,
	isPlayingTimeline: false,
	initialState: null,
	activePropertyAnimations: {},
});

/**
 * Crea el estado mutable según las capacidades del actor
 */
const createStateFromCapabilities = (
	config: ActorConfig,
): ActorState["state"] => {
	const { capabilities } = config;
	return {
		animations: capabilities.hasAnimations
			? createInitialAnimationSlice()
			: undefined,
		locomotion: capabilities.hasLocomotion
			? createInitialLocomotionSlice()
			: undefined,
		timeline: capabilities.hasTimeline
			? createInitialTimelineSlice()
			: undefined,
		metadata: {},
	};
};

// ═══════════════════════════════════════════════════════════════
// STORE IMPLEMENTATION
// ═══════════════════════════════════════════════════════════════

export const useActorStore = create<ActorStore>((set, get) => ({
	actors: {},

	// ─── REGISTRO ─────────────────────────────────────────────
	registerActor: (actorId, groupRef, config) => {
		set((state) => {
			if (state.actors[actorId]) {
				console.warn(`Actor ${actorId} ya está registrado. Ignorando.`);
				return state;
			}

			const newActor: ActorState = {
				actorId,
				groupRef,
				config,
				state: createStateFromCapabilities(config),
			};

			return {
				actors: {
					...state.actors,
					[actorId]: newActor,
				},
			};
		});
	},

	unregisterActor: (actorId: string) => {
		set((state) => {
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
			const { [actorId]: _, ...rest } = state.actors;
			return { actors: rest };
		});
	},

	// ─── DISPATCH UNIFICADO ───────────────────────────────────
	dispatch: (actorId: string, command: ActorCommand) => {
		const actor = get().actors[actorId];
		if (!actor) {
			console.warn(`[dispatch] Actor ${actorId} no existe`);
			return;
		}

		const { capabilities } = actor.config;

		switch (command.type) {
			// ── Comandos de Animación ──
			case "transitionTo":
			case "setSpeed":
			case "play":
			case "pause":
			case "resume":
			case "stop":
				if (!capabilities.hasAnimations) {
					console.warn(
						`[dispatch] Actor ${actorId} no soporta animaciones. Comando ignorado: ${command.type}`,
					);
					return;
				}
				// Encolar comando para que el hook lo procese
				get().addCommand(actorId, command);
				break;

			// ── Comandos de Locomoción ──
			case "setMovementIntent":
				if (!capabilities.hasLocomotion) {
					console.warn(
						`[dispatch] Actor ${actorId} no soporta locomoción. Comando ignorado.`,
					);
					return;
				}
				get().setMovementIntent(actorId, {
					direction: new THREE.Vector3(...command.payload.direction),
					speed: command.payload.speed,
					active: command.payload.active,
				});
				break;

			// ── Comandos de Timeline ──
			case "setControlMode":
				if (!capabilities.hasTimeline) {
					console.warn(
						`[dispatch] Actor ${actorId} no soporta timeline. Comando ignorado.`,
					);
					return;
				}
				get().setControlMode(actorId, command.payload.mode);
				break;

			case "loadTimeline":
				if (!capabilities.hasTimeline) return;
				get().loadTimeline(actorId, command.payload.timeline);
				break;

			case "startTimeline":
				if (!capabilities.hasTimeline) return;
				get().startTimeline(actorId);
				break;

			case "stopTimeline":
				if (!capabilities.hasTimeline) return;
				get().stopTimeline(actorId);
				break;
		}
	},

	// ─── ANIMACIONES ──────────────────────────────────────────
	setCurrentAnimation: (actorId, animation) => {
		set((state) => {
			const actor = state.actors[actorId];
			if (!actor?.state.animations) return state;
			return {
				actors: {
					...state.actors,
					[actorId]: {
						...actor,
						state: {
							...actor.state,
							animations: {
								...actor.state.animations,
								currentAnimation: animation,
							},
						},
					},
				},
			};
		});
	},

	setCurrentState: (actorId, stateName) => {
		set((state) => {
			const actor = state.actors[actorId];
			if (!actor?.state.animations) return state;
			return {
				actors: {
					...state.actors,
					[actorId]: {
						...actor,
						state: {
							...actor.state,
							animations: {
								...actor.state.animations,
								currentState: stateName,
							},
						},
					},
				},
			};
		});
	},

	setPreviousAnimation: (actorId, animation) => {
		set((state) => {
			const actor = state.actors[actorId];
			if (!actor?.state.animations) return state;
			return {
				actors: {
					...state.actors,
					[actorId]: {
						...actor,
						state: {
							...actor.state,
							animations: {
								...actor.state.animations,
								previousAnimation: animation,
							},
						},
					},
				},
			};
		});
	},

	setPreviousState: (actorId, stateName) => {
		set((state) => {
			const actor = state.actors[actorId];
			if (!actor?.state.animations) return state;
			return {
				actors: {
					...state.actors,
					[actorId]: {
						...actor,
						state: {
							...actor.state,
							animations: {
								...actor.state.animations,
								previousState: stateName,
							},
						},
					},
				},
			};
		});
	},

	setPersistentAnimations: (actorId, persistent) => {
		set((state) => {
			const actor = state.actors[actorId];
			if (!actor?.state.animations) return state;
			return {
				actors: {
					...state.actors,
					[actorId]: {
						...actor,
						state: {
							...actor.state,
							animations: {
								...actor.state.animations,
								persistentAnimations: persistent,
							},
						},
					},
				},
			};
		});
	},

	setPlayingStatus: (actorId, status) => {
		set((state) => {
			const actor = state.actors[actorId];
			if (!actor?.state.animations) return state;
			return {
				actors: {
					...state.actors,
					[actorId]: {
						...actor,
						state: {
							...actor.state,
							animations: {
								...actor.state.animations,
								...status,
							},
						},
					},
				},
			};
		});
	},

	setTransitioning: (actorId, isTransitioning) => {
		set((state) => {
			const actor = state.actors[actorId];
			if (!actor?.state.animations) return state;
			return {
				actors: {
					...state.actors,
					[actorId]: {
						...actor,
						state: {
							...actor.state,
							animations: {
								...actor.state.animations,
								isTransitioning,
							},
						},
					},
				},
			};
		});
	},

	// ─── LOCOMOCIÓN ───────────────────────────────────────────
	setMovementIntent: (actorId, intent) => {
		set((state) => {
			const actor = state.actors[actorId];
			if (!actor?.state.locomotion) return state;
			return {
				actors: {
					...state.actors,
					[actorId]: {
						...actor,
						state: {
							...actor.state,
							locomotion: {
								...actor.state.locomotion,
								movementIntent: intent,
							},
						},
					},
				},
			};
		});
	},

	addCommand: (actorId, command) => {
		set((state) => {
			const actor = state.actors[actorId];
			if (!actor?.state.locomotion) return state;
			return {
				actors: {
					...state.actors,
					[actorId]: {
						...actor,
						state: {
							...actor.state,
							locomotion: {
								...actor.state.locomotion,
								pendingCommands: [
									...actor.state.locomotion.pendingCommands,
									command,
								],
							},
						},
					},
				},
			};
		});
	},

	clearCommands: (actorId) => {
		set((state) => {
			const actor = state.actors[actorId];
			if (!actor?.state.locomotion) return state;
			return {
				actors: {
					...state.actors,
					[actorId]: {
						...actor,
						state: {
							...actor.state,
							locomotion: {
								...actor.state.locomotion,
								pendingCommands: [],
							},
						},
					},
				},
			};
		});
	},

	getPendingCommands: (actorId) => {
		const actor = get().actors[actorId];
		return actor?.state.locomotion?.pendingCommands ?? [];
	},

	// ─── TIMELINE ─────────────────────────────────────────────
	setControlMode: (actorId, mode) => {
		set((state) => {
			const actor = state.actors[actorId];
			if (!actor?.state.timeline) return state;
			return {
				actors: {
					...state.actors,
					[actorId]: {
						...actor,
						state: {
							...actor.state,
							timeline: {
								...actor.state.timeline,
								controlMode: mode,
							},
						},
					},
				},
			};
		});
	},

	loadTimeline: (actorId, timeline) => {
		set((state) => {
			const actor = state.actors[actorId];
			if (!actor?.state.timeline) return state;
			return {
				actors: {
					...state.actors,
					[actorId]: {
						...actor,
						state: {
							...actor.state,
							timeline: {
								...actor.state.timeline,
								timeline,
							},
						},
					},
				},
			};
		});
	},

	startTimeline: (actorId) => {
		set((state) => {
			const actor = state.actors[actorId];
			if (!actor?.state.timeline) return state;
			return {
				actors: {
					...state.actors,
					[actorId]: {
						...actor,
						state: {
							...actor.state,
							timeline: {
								...actor.state.timeline,
								isPlayingTimeline: true,
								controlMode: "PLAYING_TIMELINE",
							},
						},
					},
				},
			};
		});
	},

	stopTimeline: (actorId) => {
		set((state) => {
			const actor = state.actors[actorId];
			if (!actor?.state.timeline) return state;
			return {
				actors: {
					...state.actors,
					[actorId]: {
						...actor,
						state: {
							...actor.state,
							timeline: {
								...actor.state.timeline,
								isPlayingTimeline: false,
								controlMode: "IDLE",
							},
						},
					},
				},
			};
		});
	},

	// ─── SELECTORES ───────────────────────────────────────────
	getActor: (actorId) => get().actors[actorId],

	getAllActors: () => get().actors,

	getConfig: (actorId) => get().actors[actorId]?.config,

	// getRef: (actorId) => get().actors[actorId]?.groupRef,

	getGraph: (actorId) => get().actors[actorId]?.config.graph || null,

	getCapabilities: (actorId) => get().actors[actorId]?.config.capabilities,

	getMovementIntent: (actorId) =>
		get().actors[actorId]?.state.locomotion?.movementIntent,

	getCurrentAnimation: (actorId) =>
		get().actors[actorId]?.state.animations?.currentAnimation ?? null,

	getCurrentState: (actorId) =>
		get().actors[actorId]?.state.animations?.currentState ?? null,

	// ─── UTILIDAD ─────────────────────────────────────────────
	resetActor: (actorId) => {
		set((state) => {
			const actor = state.actors[actorId];
			if (!actor) return state;
			return {
				actors: {
					...state.actors,
					[actorId]: {
						...actor,
						state: createStateFromCapabilities(actor.config),
					},
				},
			};
		});
	},

	clear: () => {
		set({ actors: {} });
	},
}));
