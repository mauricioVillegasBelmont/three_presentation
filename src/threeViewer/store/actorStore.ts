// store/actorStore.ts
// Zustand store for managing actor states across the application

import { create } from "zustand";
import type {
	ActorState,
	ActorControlMode,
	ActorTimeline,
	ActorPropertyAnimation,
} from "threeViewer/types/actor.types";

interface ActorStore {
	// Map of actor states by actorId
	actors: Record<string, ActorState>;

	// Actions
	setControlMode: (actorId: string, mode: ActorControlMode) => void;
	loadTimeline: (actorId: string, timeline: ActorTimeline) => void;
	clearTimeline: (actorId: string) => void;
	setInitialState: (actorId: string, state: string) => void;
	startTimeline: (actorId: string) => void;
	stopTimeline: (actorId: string) => void;
	pauseTimeline: (actorId: string) => void;
	resumeTimeline: (actorId: string) => void;
	getActorState: (actorId: string) => ActorState | undefined;
	updatePropertyAnimation: (
		actorId: string,
		property: "position" | "rotation" | "scale",
		animation: ActorPropertyAnimation | null
	) => void;
}

const createInitialActorState = (): ActorState => ({
	controlMode: "IDLE",
	timeline: null,
	isPlayingTimeline: false,
	initialState: null,
	activePropertyAnimations: {},
});

export const useActorStore = create<ActorStore>((set, get) => ({
	actors: {},

	setControlMode: (actorId: string, mode: ActorControlMode) => {
		set((state) => {
			const currentActor = state.actors[actorId] || createInitialActorState();

			return {
				actors: {
					...state.actors,
					[actorId]: {
						...currentActor,
						controlMode: mode,
						// Update isPlayingTimeline based on mode
						isPlayingTimeline: mode === "PLAYING_TIMELINE",
					},
				},
			};
		});
	},

	loadTimeline: (actorId: string, timeline: ActorTimeline) => {
		set((state) => {
			const currentActor = state.actors[actorId] || createInitialActorState();

			return {
				actors: {
					...state.actors,
					[actorId]: {
						...currentActor,
						timeline,
					},
				},
			};
		});
	},

	clearTimeline: (actorId: string) => {
		set((state) => {
			const currentActor = state.actors[actorId];
			if (!currentActor) return state;

			return {
				actors: {
					...state.actors,
					[actorId]: {
						...currentActor,
						timeline: null,
					},
				},
			};
		});
	},

	setInitialState: (actorId: string, state: string) => {
		set((storeState) => {
			const currentActor =
				storeState.actors[actorId] || createInitialActorState();

			return {
				actors: {
					...storeState.actors,
					[actorId]: {
						...currentActor,
						initialState: state,
					},
				},
			};
		});
	},

	startTimeline: (actorId: string) => {
		set((state) => {
			const currentActor = state.actors[actorId] || createInitialActorState();

			return {
				actors: {
					...state.actors,
					[actorId]: {
						...currentActor,
						isPlayingTimeline: true,
						controlMode: "PLAYING_TIMELINE",
					},
				},
			};
		});
	},

	stopTimeline: (actorId: string) => {
		set((state) => {
			const currentActor = state.actors[actorId];
			if (!currentActor) return state;

			return {
				actors: {
					...state.actors,
					[actorId]: {
						...currentActor,
						isPlayingTimeline: false,
						controlMode: "IDLE",
					},
				},
			};
		});
	},

	pauseTimeline: (actorId: string) => {
		set((state) => {
			const currentActor = state.actors[actorId];
			if (!currentActor) return state;

			return {
				actors: {
					...state.actors,
					[actorId]: {
						...currentActor,
						isPlayingTimeline: false,
						controlMode: "PAUSED",
					},
				},
			};
		});
	},

	resumeTimeline: (actorId: string) => {
		set((state) => {
			const currentActor = state.actors[actorId];
			if (!currentActor) return state;

			return {
				actors: {
					...state.actors,
					[actorId]: {
						...currentActor,
						isPlayingTimeline: true,
						controlMode: "PLAYING_TIMELINE",
					},
				},
			};
		});
	},

	getActorState: (actorId: string) => {
		return get().actors[actorId];
	},

	updatePropertyAnimation: (
		actorId: string,
		property: "position" | "rotation" | "scale",
		animation: ActorPropertyAnimation | null
	) => {
		set((state) => {
			const currentActor = state.actors[actorId] || createInitialActorState();
			const currentAnimations = currentActor.activePropertyAnimations;

			let newAnimations;
			if (animation === null) {
				// Remove the animation
				const { [property]: _, ...rest } = currentAnimations;
				newAnimations = rest;
			} else {
				// Add/update the animation
				newAnimations = {
					...currentAnimations,
					[property]: animation,
				};
			}

			return {
				actors: {
					...state.actors,
					[actorId]: {
						...currentActor,
						activePropertyAnimations: newAnimations,
					},
				},
			};
		});
	},
}));
