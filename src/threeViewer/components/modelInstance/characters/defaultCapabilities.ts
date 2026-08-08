import type { ActorCapabilities, ActorType } from "src/threeViewer/types";

/**
 * Helper para crear capacidades según el tipo
 */
export const DEFAULT_CAPABILITIES: Record<ActorType, ActorCapabilities> = {
	static: {
		hasAnimations: false,
		hasLocomotion: false,
		hasTimeline: false,
		hasInteractions: false,
	},
	animated: {
		hasAnimations: true,
		hasLocomotion: false,
		hasTimeline: false,
		hasInteractions: false,
	},
	character: {
		hasAnimations: true,
		hasLocomotion: true,
		hasTimeline: false,
		hasInteractions: false,
	},
	interactive: {
		hasAnimations: true,
		hasLocomotion: false,
		hasTimeline: false,
		hasInteractions: true,
	},
	timeline: {
		hasAnimations: true,
		hasLocomotion: false,
		hasTimeline: true,
		hasInteractions: false,
	},
};
