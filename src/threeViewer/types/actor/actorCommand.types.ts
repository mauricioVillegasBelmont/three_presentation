// types/actor/actorCommand.types.ts
import type {
	ActorTimeline,
	ActorControlMode,
	// ActorPropertyAnimation,
} from "../timeline";
// ═══════════════════════════════════════════════════════════════
// COMANDOS (Union type discriminada)
// ═══════════════════════════════════════════════════════════════

/**
 * Comandos que se pueden enviar a un actor
 * Union type discriminada para type-safety
 */
export type ActorCommand =
	| {
			type: "transitionTo";
			payload: {
				animation: string;
				override?: Partial<Record<string, unknown>>;
			};
	  }
	| { type: "setSpeed"; payload: { speed: number } }
	| { type: "play"; payload?: { animation?: string } }
	| { type: "pause"; payload?: never }
	| { type: "resume"; payload?: never }
	| { type: "stop"; payload?: never }
	| {
			type: "setMovementIntent";
			payload: {
				direction: [number, number, number];
				speed: number;
				active: boolean;
			};
	  }
	| { type: "setControlMode"; payload: { mode: ActorControlMode } }
	| { type: "loadTimeline"; payload: { timeline: ActorTimeline } }
	| { type: "startTimeline"; payload?: never }
	| { type: "stopTimeline"; payload?: never };
