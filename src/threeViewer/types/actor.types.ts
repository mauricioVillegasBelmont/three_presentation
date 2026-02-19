// types/actor.types.ts
import type { AnimationTransition } from "./index";

// Export type for the ref
export type ActorRef = {
	// Animation orchestrator methods
	play: (animation: string) => void;
	transitionTo: (state: string) => void;
	pause: () => void;
	resume: () => void;
	stop: () => void;
	setSpeed: (speed: number) => void;
	getCurrentState: () => string;
	getCurrentAnimation: () => string | null;

	// Timeline control methods
	playTimeline: () => void;
	stopTimeline: () => void;

	// External control methods
	moveForward: (speed?: number) => void;
	moveBackward: (speed?: number) => void;
	rotateLeft: (speed?: number) => void;
	rotateRight: (speed?: number) => void;
	stopMovement: () => void;

	// State
	getControlMode: () => ActorControlMode;
};

/**
 * Actor state machine states
 */
export type ActorControlMode =
	| "IDLE" // No active control
	| "PLAYING_TIMELINE" // Being controlled by Director timeline
	| "EXTERNAL_CONTROL" // Being controlled by external input (keyboard, etc.)
	| "PAUSED"; // Timeline paused, waiting

/**
 * Property animation configuration for position, rotation, or scale
 */
export interface ActorPropertyAnimation {
	/** Target value */
	target: [number, number, number];
	/** Duration in seconds */
	duration: number;
	/** Easing function */
	easing?: (t: number) => number;
	/** Callback when animation starts */
	onStart?: () => void;
	/** Callback when animation completes */
	onComplete?: () => void;
}

/**
 * Actor timeline event types
 */
export type ActorEventType =
	| "ANIMATION_PLAY" // Play a specific animation
	| "ANIMATION_STOP" // Stop current animation
	| "ANIMATION_PAUSE" // Pause current animation
	| "ANIMATION_RESUME" // Resume paused animation
	| "STATE_TRANSITION" // Transition to a new animation state
	| "POSITION_MOVE" // Animate position
	| "ROTATION_MOVE" // Animate rotation
	| "SCALE_CHANGE" // Animate scale
	| "SPEED_CHANGE" // Change animation speed
	| "CONTROL_MODE_SWITCH"; // Switch control mode

/**
 * Actor timeline event structure
 */
export interface ActorEvent {
	/** Time in seconds when this event should trigger */
	time: number;
	/** Type of event */
	type: ActorEventType;
	/** Event-specific data */
	data: ActorEventData;
	/** Whether this event has been triggered (used internally) */
	triggered?: boolean;
}

/**
 * Union type for actor event data
 */
export type ActorEventData =
	| { animation: string; transition?: AnimationTransition } // ANIMATION_PLAY
	| Record<string, never> // ANIMATION_STOP/PAUSE/RESUME
	| { state: string; transition?: AnimationTransition } // STATE_TRANSITION
	| ActorPropertyAnimation // POSITION_MOVE/ROTATION_MOVE/SCALE_CHANGE
	| { speed: number } // SPEED_CHANGE
	| { mode: ActorControlMode }; // CONTROL_MODE_SWITCH

/**
 * Actor timeline - array of events
 */
export type ActorTimeline = ActorEvent[];

/**
 * Actor state for Zustand store
 */
export interface ActorState {
	/** Current control mode */
	controlMode: ActorControlMode;
	/** Current timeline (if any) */
	timeline: ActorTimeline | null;
	/** Whether actor is currently playing timeline */
	isPlayingTimeline: boolean;
	/** Initial state to return to after timeline ends */
	initialState: string | null;
	/** Current property animations in progress */
	activePropertyAnimations: {
		position?: ActorPropertyAnimation;
		rotation?: ActorPropertyAnimation;
		scale?: ActorPropertyAnimation;
	};
}

/**
 * Actor store actions
 */
export interface ActorStoreActions {
	/** Set actor control mode */
	setControlMode: (actorId: string, mode: ActorControlMode) => void;
	/** Load timeline for actor */
	loadTimeline: (actorId: string, timeline: ActorTimeline) => void;
	/** Clear actor timeline */
	clearTimeline: (actorId: string) => void;
	/** Set initial state for actor */
	setInitialState: (actorId: string, state: string) => void;
	/** Start timeline playback */
	startTimeline: (actorId: string) => void;
	/** Stop timeline playback */
	stopTimeline: (actorId: string) => void;
	/** Pause timeline playback */
	pauseTimeline: (actorId: string) => void;
	/** Resume timeline playback */
	resumeTimeline: (actorId: string) => void;
	/** Get actor state */
	getActorState: (actorId: string) => ActorState | undefined;
}

/**
 * Actor Reducer
 */

export type ActorReducer = (
	state: ActorReducerState,
	action: ActorReducerAction
) => ActorReducerState;

// Actor state reducer
export type ActorReducerState = {
	controlMode: ActorControlMode;
	isTimelineLoaded: boolean;
	isExternalControlEnabled: boolean;
};

export type ActorReducerAction =
	| { type: "SET_MODE"; payload: ActorControlMode }
	| { type: "SET_TIMELINE_LOADED"; payload: boolean }
	| { type: "SET_EXTERNAL_CONTROL"; payload: boolean };
