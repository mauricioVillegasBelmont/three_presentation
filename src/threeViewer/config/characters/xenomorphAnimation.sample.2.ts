// config/characterAnimations.ts
import { Easing } from "threeViewer/utils/easing";
import type { AnimationGraph } from "threeViewer/types/animation.types";

export const characterAnimationGraph: AnimationGraph = {
	// El personaje comienza en estado idle
	initialState: "idle",

	states: {
		// ============= ESTADO IDLE =============
		idle: {
			name: "Idle State",

			// Múltiples variantes de idle para mayor realismo
			animations: [
				{
					name: "idle_normal",
					loop: true, // Repite indefinidamente
					transition: { duration: 0.3 }, // Transición suave al entrar
				},
				{
					name: "idle_lookaround",
					loop: false, // Solo una vez
					duration: 4.5, // Dura 4.5 segundos
					onComplete: () => {
						console.log("Terminó de mirar alrededor");
						// Vuelve automáticamente a idle_normal
					},
				},
				{
					name: "idle_tired",
					loop: true,
					repetitions: 3, // Se cansa 3 veces y vuelve a normal
				},
			],

			// Transiciones permitidas DESDE idle
			transitions: {
				// A walking con transición suave de 0.2s
				walking: {
					duration: 0.2,
					easing: Easing.easeInOut,
				},
				// A running más rápido
				running: {
					duration: 0.15,
					easing: Easing.easeOut,
				},
				jumping: {
					duration: 0.1,
				},
				attacking: {
					duration: 0.1,
				},
				// No se permite transición directa a sliding
				// Para eso primero debe ir a running
			},

			defaultAnimation: "idle_normal", // Animación por defecto
			playOnEnter: true, // Se reproduce al entrar
		},

		// ============= ESTADO WALKING =============
		walking: {
			name: "Walking State",

			animations: [
				{
					name: "walk_forward",
					loop: true,
					// Velocidad de walk ajustada para match con el movimiento
					transition: { duration: 0.2 },
				},
				{
					name: "walk_backwards",
					loop: true,
					// Más lento al retroceder
					duration: 1.2,
				},
				{
					name: "walk_strafe_left",
					loop: true,
				},
				{
					name: "walk_strafe_right",
					loop: true,
				},
			],

			transitions: {
				idle: {
					duration: 0.2,
					easing: Easing.easeIn,
				},
				running: {
					duration: 0.3,
					easing: Easing.easeOut,
				},
				jumping: {
					duration: 0.15,
				},
			},

			defaultAnimation: "walk_forward",
			playOnEnter: true,
		},

		// ============= ESTADO RUNNING =============
		running: {
			name: "Running State",

			animations: [
				{
					name: "run",
					loop: true,
					// Entrada rápida al running
					transition: { duration: 0.1, easing: Easing.easeInQuad },
				},
				{
					name: "sprint",
					loop: true,
					// Más rápido pero cansa más
					duration: 0.8,
				},
			],

			transitions: {
				idle: {
					duration: 0.25,
					easing: Easing.easeIn,
				},
				walking: {
					duration: 0.2,
					easing: Easing.easeOut,
				},
				sliding: {
					duration: 0.15,
					easing: Easing.easeInQuad,
				},
				jumping: {
					duration: 0.1,
				},
			},

			defaultAnimation: "run",
			playOnEnter: true,
		},

		// ============= ESTADO JUMPING =============
		jumping: {
			name: "Jumping State",

			// Secuencia completa de salto
			animations: [
				{
					name: "jump_start",
					loop: false, // Animación de impulso (una vez)
					duration: 0.2,
					onStart: () => {
						console.log("Inicia salto - agachándose");
					},
					onComplete: () => {
						console.log("Despegue completado");
					},
				},
				{
					name: "jump_loop",
					loop: true, // Animación en el aire (repite)
					duration: 0.8,
				},
				{
					name: "jump_land",
					loop: false, // Animación de aterrizaje (una vez)
					duration: 0.3,
					onComplete: () => {
						console.log("Aterrizaje completado");
					},
				},
			],

			transitions: {
				idle: {
					duration: 0.15,
					// Solo permite idle después de jump_land
				},
				walking: {
					duration: 0.15,
				},
				running: {
					duration: 0.15,
				},
			},

			defaultAnimation: "jump_start", // Empieza con el impulso
			playOnEnter: true, // Inmediatamente
		},

		// ============= ESTADO ATTACKING =============
		attacking: {
			name: "Attacking State",

			animations: [
				{
					name: "attack_light",
					loop: false,
					duration: 0.5,
					onStart: () => {
						console.log("Ataque ligero - daño 10");
					},
					onComplete: () => {
						console.log("Ataque ligero terminado, ready para combo");
					},
				},
				{
					name: "attack_heavy",
					loop: false,
					duration: 1.2,
					onStart: () => {
						console.log("Ataque pesado - daño 30");
					},
				},
				{
					name: "attack_combo_1",
					loop: false,
					duration: 0.4,
				},
				{
					name: "attack_combo_2",
					loop: false,
					duration: 0.4,
				},
				{
					name: "attack_combo_3",
					loop: false,
					duration: 0.6,
					onComplete: () => {
						console.log("COMBO COMPLETADO! daño extra 50");
					},
				},
			],

			transitions: {
				idle: {
					duration: 0.2,
					// Solo permite volver a idle después del ataque
				},
				walking: {
					duration: 0.2,
				},
				// No permite transición a running mientras ataca
			},

			defaultAnimation: "attack_light",
			playOnEnter: true,
		},

		// ============= ESTADO SPECIAL =============
		special: {
			name: "Special Moves",

			animations: [
				{
					name: "dance",
					loop: true,
					transition: { duration: 0.4, easing: Easing.easeOutElastic },
				},
				{
					name: "taunt",
					loop: false,
					duration: 2.0,
					onComplete: () => {
						console.log("Taunt completado - animos!");
					},
				},
				{
					name: "victory",
					loop: true,
					transition: { duration: 0.5, easing: Easing.easeOutBounce },
				},
			],

			transitions: {
				idle: {
					duration: 0.3,
				},
				walking: {
					duration: 0.3,
				},
				running: {
					duration: 0.3,
				},
			},

			defaultAnimation: "dance",
			playOnEnter: false, // No se reproduce automáticamente, requiere input
		},

		// ============= ESTADO HIT/STAGGER =============
		hit: {
			name: "Hit Reaction",

			animations: [
				{
					name: "hit_front",
					loop: false,
					duration: 0.3,
				},
				{
					name: "hit_back",
					loop: false,
					duration: 0.3,
				},
				{
					name: "stagger",
					loop: false,
					duration: 0.8,
				},
				{
					name: "knockdown",
					loop: false,
					duration: 1.5,
					onComplete: () => {
						console.log("Knockdown - personaje en el suelo");
					},
				},
			],

			transitions: {
				idle: {
					duration: 0.2, // Vuelve a idle después del hit
				},
				// No puede atacar mientras recibe daño
			},

			defaultAnimation: "hit_front",
			playOnEnter: true,
		},
	},
};
