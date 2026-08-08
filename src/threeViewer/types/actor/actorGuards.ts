// types/actor/actorGuards.ts
import type {
	ActorState,
	ActorAnimationSlice,
	ActorLocomotionSlice,
	ActorTimelineSlice,
} from "./actor.types";

/**
 * Type guards para verificar capacidades de un actor
 * Permiten type-safety al acceder a slices opcionales
 */

/** ¿Este actor tiene animaciones? */
export function hasAnimations(
	actor: ActorState | undefined,
): actor is ActorState & { state: { animations: ActorAnimationSlice } } {
	// console.log(actor);
	return (
		actor?.config.capabilities.hasAnimations === true &&
		actor.state.animations !== undefined
	);
}

/** ¿Este actor tiene locomoción? */
export function hasLocomotion(
	actor: ActorState | undefined,
): actor is ActorState & { state: { locomotion: ActorLocomotionSlice } } {
	return (
		actor?.config.capabilities.hasLocomotion === true &&
		actor.state.locomotion !== undefined
	);
}

/** ¿Este actor tiene timeline? */
export function hasTimeline(
	actor: ActorState | undefined,
): actor is ActorState & { state: { timeline: ActorTimelineSlice } } {
	return (
		actor?.config.capabilities.hasTimeline === true &&
		actor.state.timeline !== undefined
	);
}

/** ¿Es un character completo (animaciones + locomoción)? */
export function isCharacter(
	actor: ActorState | undefined,
): actor is ActorState & {
	state: {
		animations: ActorAnimationSlice;
		locomotion: ActorLocomotionSlice;
	};
} {
	return hasAnimations(actor) && hasLocomotion(actor);
}

/** ¿Tiene graph de animaciones? */
export function hasGraph(actor: ActorState | undefined): actor is ActorState & {
	config: { graph: NonNullable<ActorState["config"]["graph"]> };
} {
	return actor?.config.graph !== undefined;
}
