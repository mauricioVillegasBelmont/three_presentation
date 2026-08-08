// store/actorSelectors.ts
import type {
	ActorStore,
	ActorState,
	ActorCapabilities,
} from "threeViewer/types/actor/actor.types";
import type { AnimationGraphConfig } from "threeViewer/types";
import type { MovementIntent } from "threeViewer/types";

// ═══════════════════════════════════════════════════════════════
// SELECTORES REACTIVOS (para usar en componentes con useActorStore)
// ═══════════════════════════════════════════════════════════════

/** Actor completo */
export const selectActor =
	(actorId: string) =>
	(state: ActorStore): ActorState | undefined =>
		state.actors[actorId];

/** Configuración del actor (inmutable) */
export const selectConfig = (actorId: string) => (state: ActorStore) =>
	state.actors[actorId]?.config;

/** Graph de animaciones */
export const selectGraph =
	(actorId: string) =>
	(state: ActorStore): AnimationGraphConfig | undefined =>
		state.actors[actorId]?.config.graph;

/** Capacidades */
export const selectCapabilities =
	(actorId: string) =>
	(state: ActorStore): ActorCapabilities | undefined =>
		state.actors[actorId]?.config.capabilities;

/** ¿Tiene una capability específica? */
export const selectHasCapability =
	(actorId: string, capability: keyof ActorCapabilities) =>
	(state: ActorStore): boolean =>
		state.actors[actorId]?.config.capabilities[capability] ?? false;

// ─── ANIMACIONES ──────────────────────────────────────────────
export const selectCurrentAnimation =
	(actorId: string) =>
	(state: ActorStore): string | null =>
		state.actors[actorId]?.state.animations?.currentAnimation ?? null;

export const selectCurrentState =
	(actorId: string) =>
	(state: ActorStore): string | null =>
		state.actors[actorId]?.state.animations?.currentState ?? null;

export const selectIsPlaying =
	(actorId: string) =>
	(state: ActorStore): boolean =>
		state.actors[actorId]?.state.animations?.isPlaying ?? false;

export const selectIsPaused =
	(actorId: string) =>
	(state: ActorStore): boolean =>
		state.actors[actorId]?.state.animations?.isPaused ?? false;

export const selectIsTransitioning =
	(actorId: string) =>
	(state: ActorStore): boolean =>
		state.actors[actorId]?.state.animations?.isTransitioning ?? false;

// ─── LOCOMOCIÓN ───────────────────────────────────────────────
export const selectMovementIntent =
	(actorId: string) =>
	(state: ActorStore): MovementIntent | undefined =>
		state.actors[actorId]?.state.locomotion?.movementIntent;

export const selectPendingCommands = (actorId: string) => (state: ActorStore) =>
	state.actors[actorId]?.state.locomotion?.pendingCommands ?? [];

// ─── TIMELINE ─────────────────────────────────────────────────
export const selectControlMode = (actorId: string) => (state: ActorStore) =>
	state.actors[actorId]?.state.timeline?.controlMode;

export const selectIsPlayingTimeline =
	(actorId: string) =>
	(state: ActorStore): boolean =>
		state.actors[actorId]?.state.timeline?.isPlayingTimeline ?? false;
