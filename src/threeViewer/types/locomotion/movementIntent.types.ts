// types/locomotion/movementIntent.types.ts
import * as THREE from "three";
import type { AnimationGraph } from "../animation";

/**
 * Intención de movimiento producida por un MovementSource
 */
export interface MovementIntent {
	direction: THREE.Vector3; // Vector normalizado (x, 0, z)
	speed: number; // 0.0 (quieto) a 1.0 (máxima velocidad)
	active: boolean; // true si hay intención de moverse
}

/**
 * Configuración base de locomoción (declarada en el JSON)
 */
export interface LocomotionConfig {
	behavior: string; // Nombre del behavior a usar (ej: "proceduralFaceMovement")
	config:
		| ProceduralFaceMovementConfig
		| RootMotionConfig
		| Record<string, unknown>; // Configuración específica del behavior
}

/**
 * Configuración específica para ProceduralFaceMovementBehavior
 */
export interface ProceduralFaceMovementConfig {
	maxSpeed: number; // Velocidad máxima en unidades/segundo
	rotationSpeed: number; // Velocidad de interpolación de rotación
	acceleration?: number; // Aceleración suave (opcional)
	deceleration?: number; // Desaceleración suave (opcional)
}

/**
 * Configuración específica para RootMotionBehavior
 */
export interface RootMotionConfig {
	extractRotation: boolean; // Extraer rotación del movimiento
	rotationSpeed?: number; // Velocidad de interpolación de rotación
	compensation?: THREE.Vector3; // Compensación manual de posición
}

/**
 * Configuración específica para ProceduralFaceTargetBehavior
 */
export interface ProceduralFaceTargetConfig {
	target: "player" | "custom"; // Hacia dónde mirar
	targetPosition?: THREE.Vector3; // Posición custom si target = "custom"
	allowStrafe: boolean; // Permitir movimiento lateral
	maxSpeed: number;
	rotationSpeed: number;
}

/**
 * API del AnimationManager que los behaviors necesitan
 */
export interface AnimationManagerAPI {
	setSpeed: (speed: number) => void;
	transitionTo: (animation: string) => void;
	currentState: string | null;
	currentAnimation: string | null;
}

/**
 * Contexto que se pasa a los behaviors en cada frame
 */
export interface BehaviorContext {
	groupRef: React.RefObject<THREE.Group>;
	intent: MovementIntent;
	animationManager: AnimationManagerAPI;
	delta: number;
	graph: AnimationGraph;
}

/**
 * Configuración extendida del JSON para estados
 */
export interface StateItemConfigWithLocomotion {
	locomotion?: LocomotionConfig;
	transitions?: Record<string, number>;
	probability?: Record<string, number>;
	allowsPersistence?: boolean;
}

/**
 * Configuración extendida del JSON para animaciones
 */
export interface AnimationItemWithMovement {
	state: string;
	loop: boolean;
	movement?: {
		speed: number;
		animationTimeScale: number;
	};
	onComplete?: {
		transitionTo?: string;
		triggerEvent?: string;
	};
}

export const DEFAULT_MOVEMENT_INTENT: MovementIntent = {
	direction: new THREE.Vector3(0, 0, 0),
	speed: 0,
	active: false,
};
