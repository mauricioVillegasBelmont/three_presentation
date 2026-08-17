// types/actor/actor.types.ts
import type { AnimationGraph, PersistentAnimationConfig } from "../animation";
import type { RefObject } from "react";
import * as THREE from "three";
import type { MovementIntent } from "../locomotion";
import type { ActorCommand } from "./actorCommand.types";
import type {
	ActorTimeline,
	ActorControlMode,
	ActorPropertyAnimation,
} from "../timeline";

// ═══════════════════════════════════════════════════════════════
// TIPOS DE ACTOR Y CAPACIDADES
// ═══════════════════════════════════════════════════════════════

/**
 * Tipo de actor - define qué capacidades tiene
 */
export type ActorType =
	| "static" // Sin animaciones, sin locomoción (piedra, árbol)
	| "animated" // Con animaciones pero sin locomoción (antorcha animada)
	| "character" // Animaciones + locomoción (xenomorph, NPC)
	| "interactive" // Con interacciones especiales (puerta, botón)
	| "timeline"; // Controlado por timeline (cinemática)

/**
 * Capacidades del actor - flags para saber qué slices usar
 */
export interface ActorCapabilities {
	hasAnimations: boolean;
	hasLocomotion: boolean;
	hasTimeline: boolean;
	hasInteractions: boolean;
}

// ═══════════════════════════════════════════════════════════════
// CONFIGURACIÓN (INMUTABLE - se setea al registrar)
// ═══════════════════════════════════════════════════════════════

/**
 * Configuración del actor - INMUTABLE después del registro
 * Contiene graph y capacidades
 */
export interface ActorConfig {
	readonly modelId: string;
	readonly type: ActorType;
	readonly capabilities: Readonly<ActorCapabilities>;
	readonly graph?: Readonly<AnimationGraph> | null;
}

// ═══════════════════════════════════════════════════════════════
// SLICES DE ESTADO (MUTABLE - se actualizan durante runtime)
// ═══════════════════════════════════════════════════════════════

/**
 * Slice de animación - solo existe si hasAnimations = true
 */
export interface ActorAnimationSlice {
	currentAnimation: string | null;
	currentState: string | null;
	previousAnimation: string | null;
	previousState: string | null;
	persistentAnimations: PersistentAnimationConfig[];
	isPlaying: boolean;
	isPaused: boolean;
	isTransitioning: boolean;
}

/**
 * Slice de locomoción - solo existe si hasLocomotion = true
 */
export interface ActorLocomotionSlice {
	movementIntent: MovementIntent;
	pendingCommands: ActorCommand[];
	position?: [number, number, number];
	rotation?: [number, number, number];
}

/**
 * Slice de timeline - solo existe si hasTimeline = true
 */
export interface ActorTimelineSlice {
	controlMode: ActorControlMode;
	timeline: ActorTimeline | null;
	isPlayingTimeline: boolean;
	initialState: string | null;
	activePropertyAnimations: {
		position?: ActorPropertyAnimation;
		rotation?: ActorPropertyAnimation;
		scale?: ActorPropertyAnimation;
	};
}

// ═══════════════════════════════════════════════════════════════
// ESTADO UNIFICADO DEL ACTOR
// ═══════════════════════════════════════════════════════════════

/**
 * Estado completo del actor
 * Combina config (inmutable) + state (mutable)
 */
export interface ActorState {
	// Identificación
	readonly actorId: string;

	// CONFIGURACIÓN (inmutable)
	readonly config: ActorConfig;

	groupRef: RefObject<THREE.Group<THREE.Object3DEventMap> | null>;
	// ESTADO (mutable - slices opcionales según capacidades)
	state: {
		animations?: ActorAnimationSlice;
		locomotion?: ActorLocomotionSlice;
		timeline?: ActorTimelineSlice;
		metadata: Record<string, unknown>;
	};
}

// ═══════════════════════════════════════════════════════════════
// STORE INTERFACE
// ═══════════════════════════════════════════════════════════════

export interface ActorStoreState {
	actors: Record<string, ActorState>;
}

export interface ActorStoreActions {
	// Registro (solo ModelInstance llama esto)
	registerActor: (
		actorId: string,
		groupRef: RefObject<THREE.Group<THREE.Object3DEventMap> | null>,
		config: ActorConfig,
	) => void;
	unregisterActor: (actorId: string) => void;

	// Dispatch unificado (cualquiera puede llamar)
	dispatch: (actorId: string, command: ActorCommand) => void;

	// ─── ANIMACIONES (solo si hasAnimations) ───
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

	// ─── LOCOMOCIÓN (solo si hasLocomotion) ───
	setMovementIntent: (actorId: string, intent: MovementIntent) => void;
	addCommand: (actorId: string, command: ActorCommand) => void;
	clearCommands: (actorId: string) => void;
	getPendingCommands: (actorId: string) => ActorCommand[];

	// ─── TIMELINE (solo si hasTimeline) ───
	setControlMode: (actorId: string, mode: ActorControlMode) => void;
	loadTimeline: (actorId: string, timeline: ActorTimeline) => void;
	startTimeline: (actorId: string) => void;
	stopTimeline: (actorId: string) => void;

	// ─── SELECTORES ───
	getActor: (actorId: string) => ActorState | undefined;
	// getActorState: (actorId: string) => ActorState | undefined;
	getAllActors: () => Record<string, ActorState>;
	getConfig: (actorId: string) => ActorConfig | undefined;
	getGraph: (actorId: string) => Readonly<AnimationGraph> | null;
	getCapabilities: (actorId: string) => ActorCapabilities | undefined;
	getMovementIntent: (actorId: string) => MovementIntent | undefined;
	getCurrentAnimation: (actorId: string) => string | null;
	getCurrentState: (actorId: string) => string | null;

	// ─── UTILIDAD ───
	resetActor: (actorId: string) => void;
	clear: () => void;
}

export type ActorStore = ActorStoreState & ActorStoreActions;
