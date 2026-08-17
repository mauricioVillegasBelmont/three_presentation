// types/animation/animationTransition.types.ts

/**
 * Easing functions disponibles (string-based para JSON)
 */
export type EasingName =
	| "linear"
	| "easeIn"
	| "easeOut"
	| "easeInOut"
	| "easeInQuad"
	| "easeInBack"
	| "easeOutElastic"
	| "easeOutBounce";

/**
 * Transición de animación - UNIFICADA
 */
export interface AnimationTransition {
	duration: number;
	easing?: EasingName | string;
}
