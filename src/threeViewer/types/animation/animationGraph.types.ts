// types/animation/animationGraph.types.ts
import type { AnimationTransition } from "./animationTransition.types";
/**
 * Configuración de una animación individual
 */
export interface AnimationItem {
	state: string;
	loop?: boolean;
	weight?: number;
	timeScale?: number;
	priority?: number;
	blendDuration?: number;
	allowRestart?: boolean;
	movement?: {
		speed: number;
		animationTimeScale: number;
	};
	movementCompensation?: { x: number; y: number; z: number };
	onComplete?: {
		transitionTo?: string | "prev";
		triggerEvent?: string;
	};
}

export type AnimationsConfig = Record<string, AnimationItem>;

/**
 * Configuración de un estado
 */
export interface StateItem {
	transitions: Record<string, AnimationTransition>;
	defaultAnimation?: string | null;
	allowsAnimationPersistence?: boolean;
	probability?: Record<string, number> | false;
	locomotion?: {
		enabled: boolean;
		behavior?: string;
		config?: Record<string, unknown>;
	};
}

export type StatesObject = Record<string, StateItem>;

/**
 * Grafo de animaciones completo - ÚNICA VERSIÓN
 */
export interface AnimationGraph {
	initialAnimation: string;
	autoplay?: boolean;
	aliases?: Record<string, string>;
	animationsConfig: AnimationsConfig;
	states: StatesObject;
}

/**
 * Configuración de un estado
 */
export interface StateItemConfig {
	transitions: Record<string, AnimationTransition>;
	defaultAnimation?: string | null;
	allowsAnimationPersistence?: boolean;
	probability?: Record<string, number> | false;
	locomotion?: {
		enabled: boolean;
		behavior?: string;
		config?: Record<string, unknown>;
	};
}

/**
 * PersistentAnimationConfig - Animaciones que se mezclan sobre la animación principal
 *
 * Diferente de loop: una animación persistente tiene peso parcial y puede coexistir
 * con la animación principal. Ejemplos:
 * - hold_weapon: mantiene el personaje sosteniendo un arma mientras camina/corre
 * - carry_object: transporta un objeto mientras se mueve
 * - injured: aplica cojera mientras camina/corre
 *
 * NO usar para animaciones one-shot como "die" - esas son animaciones regulares
 * con loop:false que terminan en una pose final
 */
export interface PersistentAnimationConfig {
	/** Nombre de la animación persistente */
	animation: string;
	/** Peso de mezcla (0-1). El peso restante va a la animación principal */
	weight: number;
	/**
	 * Si false, la animación se reproduce una vez y mantiene la pose final
	 * Si true, la animación se repite continuamente
	 */
	replay?: boolean;
	/** Duración del fade in/out para esta animación persistente */
	blendDuration?: number;
	/** Capas opcionales para mezcla selectiva (futuro uso) */
	layers?: string[];
}

export interface WeightProbabilityConfig {
	[animationName: string]: number;
}
