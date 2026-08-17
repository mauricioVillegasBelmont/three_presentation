// behaviors/ProceduralFaceMovementBehavior.ts
import * as THREE from "three";
import type { LocomotionBehavior } from "./LocomotionBehavior";
import type {
	BehaviorContext,
	ProceduralFaceMovementConfig,
} from "src/threeViewer/types";

export class ProceduralFaceMovementBehavior implements LocomotionBehavior {
	private config: ProceduralFaceMovementConfig;
	private currentSpeed: number = 0;

	constructor(config: ProceduralFaceMovementConfig) {
		// console.log("ProceduralFaceMovementBehavior", { config });
		this.config = {
			maxSpeed: config.maxSpeed ?? 5.0,
			rotationSpeed: config.rotationSpeed ?? 8.0,
			acceleration: config.acceleration ?? 5.0,
			deceleration: config.deceleration ?? 3.0,
		};
	}

	execute(context: BehaviorContext): void {
		const { groupRef, intent, animationManager, delta, graph } = context;

		if (!groupRef.current) return;

		// Obtener la animación actual y su configuración de movimiento
		const currentAnimation = animationManager.currentAnimation;
		const animationConfig = currentAnimation
			? graph.animationsConfig[currentAnimation]
			: null;

		// Leer el speed de la animación actual (si existe)
		const animationMovementSpeed = animationConfig?.movement?.speed || 1.0;

		// Usar el speed de la animación si existe, sino usar el maxSpeed del behavior
		const effectiveMaxSpeed = animationMovementSpeed ?? this.config.maxSpeed;

		// Si no hay intención activa, desacelerar
		if (!intent.active) {
			this.applyDeceleration(groupRef, delta);

			// SOLO ajustar timeScale si el estado actual tiene locomoción habilitada
			// const currentState = animationManager.currentState;
			// const stateConfig = currentState ? graph.states[currentState] : null;
			// const locomotionEnabled = stateConfig?.locomotion?.enabled ?? false;

			// if (locomotionEnabled) {
			// 	// Solo reducir velocidad si estamos en un estado de locomoción
			// 	animationManager.setSpeed(0.1);
			// }
			// Si el estado NO tiene locomoción (ej: attacking), NO tocar el timeScale
			return;
		}

		// 1. Calcular velocidad objetivo usando el effectiveMaxSpeed
		const targetSpeed = effectiveMaxSpeed * intent.speed;

		// 2. Aplicar aceleración suave
		this.currentSpeed = this.applyAcceleration(targetSpeed, delta);

		// 3. Mover posición
		const moveDistance = this.currentSpeed * delta;
		groupRef.current.position.x += intent.direction.x * moveDistance;
		groupRef.current.position.z += intent.direction.z * moveDistance;

		// 4. Calcular rotación hacia el movimiento
		const targetRotation = Math.atan2(intent.direction.x, intent.direction.z);
		const currentRotation = groupRef.current.rotation.y;

		// 5. Interpolar rotación suavemente
		const newRotation = this.lerpAngle(
			currentRotation,
			targetRotation,
			this.config.rotationSpeed * delta,
		);
		groupRef.current.rotation.y = newRotation;

		// 6. Sincronizar velocidad de animación con velocidad de movimiento
		// const normalizedSpeed = this.currentSpeed / effectiveMaxSpeed;
		// animationManager.setSpeed(normalizedSpeed);
	}

	onEnter(context: BehaviorContext): void {
		this.currentSpeed = 0;
		console.log(context);
	}

	onExit(context: BehaviorContext): void {
		// Cleanup
		console.log(context);
	}

	needsUpdate(newConfig: ProceduralFaceMovementConfig): boolean {
		return (
			newConfig.maxSpeed !== this.config.maxSpeed ||
			newConfig.rotationSpeed !== this.config.rotationSpeed
		);
	}

	private applyAcceleration(targetSpeed: number, delta: number): number {
		const diff = targetSpeed - this.currentSpeed;
		const acceleration =
			diff > 0 ? this.config.acceleration! : this.config.deceleration!;
		const change = acceleration * delta;

		if (Math.abs(diff) < change) {
			return targetSpeed;
		}

		return this.currentSpeed + Math.sign(diff) * change;
	}

	private applyDeceleration(
		groupRef: React.RefObject<THREE.Group>,
		delta: number,
	): void {
		console.log(groupRef);
		if (this.currentSpeed > 0) {
			this.currentSpeed = Math.max(
				0,
				this.currentSpeed - this.config.deceleration! * delta,
			);
		}
	}

	private lerpAngle(a: number, b: number, t: number): number {
		const diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
		return a + diff * Math.min(t, 1);
	}
}
