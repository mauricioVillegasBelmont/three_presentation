// types/timeline/actorTimeline.types.ts
import type { AnimationTransition } from "../animation/animationTransition.types";

export type ActorControlMode =
	| "IDLE"
	| "PLAYING_TIMELINE"
	| "EXTERNAL_CONTROL"
	| "PAUSED";

export interface ActorPropertyAnimation {
	target: [number, number, number];
	duration: number;
	easing?: (t: number) => number;
	onStart?: () => void;
	onComplete?: () => void;
}

export type ActorEventType =
	| "ANIMATION_PLAY"
	| "ANIMATION_STOP"
	| "ANIMATION_PAUSE"
	| "ANIMATION_RESUME"
	| "STATE_TRANSITION"
	| "POSITION_MOVE"
	| "ROTATION_MOVE"
	| "SCALE_CHANGE"
	| "SPEED_CHANGE"
	| "CONTROL_MODE_SWITCH";

export type ActorEventData =
	| { animation: string; transition?: AnimationTransition }
	| Record<string, never>
	| { state: string; transition?: AnimationTransition }
	| ActorPropertyAnimation
	| { speed: number }
	| { mode: ActorControlMode };

export interface ActorEvent {
	time: number;
	type: ActorEventType;
	data: ActorEventData;
	triggered?: boolean;
}

export type ActorTimeline = ActorEvent[];
