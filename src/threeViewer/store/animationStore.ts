// store/animationStore.ts
// Zustand store for managing animation states across the application

import { create } from "zustand";
import type { PersistentAnimationConfig } from "src/threeViewer/types/animation/animationManager.types";

/**
 * Animation state for a single actor
 */
export interface ActorAnimationState {
	/** Current playing animation name */
	currentAnimation: string | null;
	/** Current state (derived from animation config) */
	currentState: string | null;
	/** Previous animation (for "prev" transitions) */
	previousAnimation: string | null;
	/** Previous state */
	previousState: string | null;
	/** Active persistent animations */
	persistentAnimations: PersistentAnimationConfig[];
	/** Is animation playing */
	isPlaying: boolean;
	/** Is animation paused */
	isPaused: boolean;
	/** Is currently transitioning */
	isTransitioning: boolean;
	/** Has timeline loaded */
	isTimelineLoaded: boolean;
}

export interface AnimationStore {
	/** Map of animation states by actorId */
	actors: Record<string, ActorAnimationState>;

	// Actions - State updates
	setCurrentAnimation: (actorId: string, animation: string | null) => void;
	setCurrentState: (actorId: string, state: string | null) => void;
	setPreviousAnimation: (actorId: string, animation: string | null) => void;
	setPreviousState: (actorId: string, state: string | null) => void;
	setPersistentAnimations: (
		actorId: string,
		persistent: PersistentAnimationConfig[],
	) => void;
	setPlayingStatus: (
		actorId: string,
		status: { isPlaying: boolean; isPaused: boolean },
	) => void;
	setTransitioning: (actorId: string, isTransitioning: boolean) => void;
	setTimelineLoaded: (actorId: string, loaded: boolean) => void;

	// Actions - Persistent animation management
	addPersistentAnimation: (
		actorId: string,
		persistent: PersistentAnimationConfig,
	) => void;
	removePersistentAnimation: (actorId: string, animationName: string) => void;
	updatePersistentAnimation: (
		actorId: string,
		animationName: string,
		config: Partial<PersistentAnimationConfig>,
	) => void;

	// Selectors - Get animation state
	getActorAnimationState: (actorId: string) => ActorAnimationState | undefined;
	getCurrentAnimation: (actorId: string) => string | null;
	getCurrentState: (actorId: string) => string | null;
	getPreviousAnimation: (actorId: string) => string | null;
	getPreviousState: (actorId: string) => string | null;
	getPersistentAnimations: (actorId: string) => PersistentAnimationConfig[];
	getPlayingStatus: (actorId: string) => {
		isPlaying: boolean;
		isPaused: boolean;
		isTransitioning: boolean;
	};

	// Utility
	resetActor: (actorId: string) => void;
	clear: () => void;
}

const createInitialAnimationState = (): ActorAnimationState => ({
	currentAnimation: null,
	currentState: null,
	previousAnimation: null,
	previousState: null,
	persistentAnimations: [],
	isPlaying: false,
	isPaused: false,
	isTransitioning: false,
	isTimelineLoaded: false,
});

export const useAnimationStore = create<AnimationStore>((set, get) => ({
	actors: {},

	// State update actions
	setCurrentAnimation: (actorId: string, animation: string | null) => {
		set((state) => {
			const currentActor =
				state.actors[actorId] || createInitialAnimationState();

			return {
				actors: {
					...state.actors,
					[actorId]: {
						...currentActor,
						currentAnimation: animation,
					},
				},
			};
		});
	},

	setCurrentState: (actorId: string, state: string | null) => {
		set((prev) => {
			const currentActor =
				prev.actors[actorId] || createInitialAnimationState();

			return {
				actors: {
					...prev.actors,
					[actorId]: {
						...currentActor,
						currentState: state,
					},
				},
			};
		});
	},

	setPreviousAnimation: (actorId: string, animation: string | null) => {
		set((state) => {
			const currentActor =
				state.actors[actorId] || createInitialAnimationState();

			return {
				actors: {
					...state.actors,
					[actorId]: {
						...currentActor,
						previousAnimation: animation,
					},
				},
			};
		});
	},

	setPreviousState: (actorId: string, stateName: string | null) => {
		set((prev) => {
			const currentActor =
				prev.actors[actorId] || createInitialAnimationState();

			return {
				actors: {
					...prev.actors,
					[actorId]: {
						...currentActor,
						previousState: stateName,
					},
				},
			};
		});
	},

	setPersistentAnimations: (
		actorId: string,
		persistent: PersistentAnimationConfig[],
	) => {
		set((state) => {
			const currentActor =
				state.actors[actorId] || createInitialAnimationState();

			return {
				actors: {
					...state.actors,
					[actorId]: {
						...currentActor,
						persistentAnimations: persistent,
					},
				},
			};
		});
	},

	setPlayingStatus: (
		actorId: string,
		status: { isPlaying: boolean; isPaused: boolean },
	) => {
		set((state) => {
			const currentActor =
				state.actors[actorId] || createInitialAnimationState();

			return {
				actors: {
					...state.actors,
					[actorId]: {
						...currentActor,
						...status,
					},
				},
			};
		});
	},

	setTransitioning: (actorId: string, isTransitioning: boolean) => {
		set((state) => {
			const currentActor =
				state.actors[actorId] || createInitialAnimationState();

			return {
				actors: {
					...state.actors,
					[actorId]: {
						...currentActor,
						isTransitioning,
					},
				},
			};
		});
	},

	setTimelineLoaded: (actorId: string, loaded: boolean) => {
		set((state) => {
			const currentActor =
				state.actors[actorId] || createInitialAnimationState();

			return {
				actors: {
					...state.actors,
					[actorId]: {
						...currentActor,
						isTimelineLoaded: loaded,
					},
				},
			};
		});
	},

	// Persistent animation management
	addPersistentAnimation: (
		actorId: string,
		persistent: PersistentAnimationConfig,
	) => {
		set((state) => {
			const currentActor =
				state.actors[actorId] || createInitialAnimationState();
			const exists = currentActor.persistentAnimations.some(
				(p) => p.animation === persistent.animation,
			);
			if (exists) return state;

			return {
				actors: {
					...state.actors,
					[actorId]: {
						...currentActor,
						persistentAnimations: [
							...currentActor.persistentAnimations,
							persistent,
						],
					},
				},
			};
		});
	},

	removePersistentAnimation: (actorId: string, animationName: string) => {
		set((state) => {
			const currentActor = state.actors[actorId];
			if (!currentActor) return state;

			return {
				actors: {
					...state.actors,
					[actorId]: {
						...currentActor,
						persistentAnimations: currentActor.persistentAnimations.filter(
							(p) => p.animation !== animationName,
						),
					},
				},
			};
		});
	},

	updatePersistentAnimation: (
		actorId: string,
		animationName: string,
		config: Partial<PersistentAnimationConfig>,
	) => {
		set((state) => {
			const currentActor = state.actors[actorId];
			if (!currentActor) return state;

			return {
				actors: {
					...state.actors,
					[actorId]: {
						...currentActor,
						persistentAnimations: currentActor.persistentAnimations.map((p) =>
							p.animation === animationName ? { ...p, ...config } : p,
						),
					},
				},
			};
		});
	},

	// Selectors
	getActorAnimationState: (actorId: string) => {
		return get().actors[actorId];
	},

	getCurrentAnimation: (actorId: string) => {
		return get().actors[actorId]?.currentAnimation ?? null;
	},

	getCurrentState: (actorId: string) => {
		return get().actors[actorId]?.currentState ?? null;
	},

	getPreviousAnimation: (actorId: string) => {
		return get().actors[actorId]?.previousAnimation ?? null;
	},

	getPreviousState: (actorId: string) => {
		return get().actors[actorId]?.previousState ?? null;
	},

	getPersistentAnimations: (actorId: string) => {
		return get().actors[actorId]?.persistentAnimations ?? [];
	},

	getPlayingStatus: (actorId: string) => {
		const actor = get().actors[actorId];
		if (!actor)
			return { isPlaying: false, isPaused: false, isTransitioning: false };
		return {
			isPlaying: actor.isPlaying,
			isPaused: actor.isPaused,
			isTransitioning: actor.isTransitioning,
		};
	},

	// Utility
	resetActor: (actorId: string) => {
		set((state) => ({
			actors: {
				...state.actors,
				[actorId]: createInitialAnimationState(),
			},
		}));
	},

	clear: () => {
		set({ actors: {} });
	},
}));

// ============================================
// Memoized Selectors - Use these in components
// ============================================

/** Get actor state by ID */
export const selectActorState = (actorId: string) => (state: AnimationStore) =>
	state.actors[actorId];

/** Get current animation for actor */
export const selectCurrentAnimation =
	(actorId: string) => (state: AnimationStore) =>
		state.actors[actorId]?.currentAnimation ?? null;

/** Get current state for actor */
export const selectCurrentState =
	(actorId: string) => (state: AnimationStore) =>
		state.actors[actorId]?.currentState ?? null;

/** Get isPlaying for actor */
export const selectIsPlaying = (actorId: string) => (state: AnimationStore) =>
	state.actors[actorId]?.isPlaying ?? false;

/** Get isPaused for actor */
export const selectIsPaused = (actorId: string) => (state: AnimationStore) =>
	state.actors[actorId]?.isPaused ?? false;

/** Get persistent animations for actor */
export const selectPersistentAnimations =
	(actorId: string) => (state: AnimationStore) =>
		state.actors[actorId]?.persistentAnimations ?? [];

/** Get actor animation config */
export const selectCurrentAnimationConfig =
	(
		actorId: string,
		animationsConfig: Record<string, string | number | boolean>,
	) =>
	(state: AnimationStore) => {
		const actor = state.actors[actorId];
		return actor?.currentAnimation
			? (animationsConfig[actor.currentAnimation] ?? null)
			: null;
	};

/** Get actor state config */
export const selectCurrentStateConfig =
	(actorId: string, states: Record<string, string | number | boolean>) =>
	(state: AnimationStore) => {
		const actor = state.actors[actorId];
		return actor?.currentState ? (states[actor.currentState] ?? null) : null;
	};
