// types/animation.types.ts
export type AnimationTransition = {
	/** Duración de la transición en segundos */
	duration: number;
	/** Función de easing para la transición */
	easing?: (t: number) => number;
};

export type AnimationSequence = {
	/** Nombre de la animación */
	name: string;
	/** Duración de la animación (opcional, si no se especifica usa la duración del clip) */
	duration?: number;
	/** Si debe hacer loop */
	loop?: boolean;
	/** Número de repeticiones (para loop) */
	repetitions?: number;
	/** Transición hacia esta animación */
	transition?: AnimationTransition;
	/** Callback al iniciar esta animación */
	onStart?: () => void;
	/** Callback al completar esta animación */
	onComplete?: () => void;
};

export type AnimationState = {
	/** Nombre del estado */
	name: string;
	/** Animaciones disponibles en este estado */
	animations: AnimationSequence[];
	/** Transiciones permitidas a otros estados */
	transitions: {
		[toState: string]: AnimationTransition;
	};
	/** Animación por defecto al entrar al estado */
	defaultAnimation?: string;
	/** Si debe reproducir la animación por defecto al entrar */
	playOnEnter?: boolean;
};

export type AnimationGraph = {
	/** Estado inicial */
	initialState: string;
	/** Estado inicial */
	autoplay?: boolean;
	/** Estados disponibles */
	states: {
		[stateName: string]: AnimationState;
	};
	/** Alias references for animation names (maps logical names to GLB animation names) */
	aliases?: {
		[logicalName: string]: string;
	};
};

export interface AnimationOrchestrator {
	/** Reproducir una animación específica */
	play: (name: string, transition?: AnimationTransition) => void;
	/** Transicionar a un estado */
	transitionTo: (stateName: string, transition?: AnimationTransition) => void;
	/** Obtener el estado actual */
	getCurrentState: () => string;
	/** Obtener la animación actual */
	getCurrentAnimation: () => string | null;
	/** Obtener el estado de la animacion actual */
	getCurrentPlayingStatus: () => boolean;
	/** Pausar animación */
	pause: () => void;
	/** Reanudar animación */
	resume: () => void;
	/** Detener animación */
	stop: () => void;
	/** Establecer velocidad */
	setSpeed: (speed: number) => void;
	/** Suscribirse a cambios de estado */
	subscribe: (
		listener: (state: string, animation: string | null) => void
	) => () => void;
	/** ✅ Obtener el estado anterior (para recuperación después de animaciones transitorias) */
	getPreviousState: () => string;
}
