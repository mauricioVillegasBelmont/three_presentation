// src/threeViewer/behaviors/camera/FreeFlyCameraBehavior.ts
import * as THREE from "three";
import type { LocomotionBehavior } from "./LocomotionBehavior";
import type {
	BehaviorContext,
	// MovementIntent,
} from "src/threeViewer/types/locomotion/locomotion.types";
import { lerpAngle, applySmoothSpeed } from "threeViewer/utils/locomotionMath";

export interface FreeFlyCameraConfig {
	maxSpeed: number;
	rotationSpeed: number;
	acceleration: number;
	deceleration: number;
	allowYMovement: boolean; // Específico de la cámara
}

export class FreeFlyCameraBehavior implements LocomotionBehavior {
	private config: FreeFlyCameraConfig;
	private currentSpeed: number = 0;

	constructor(config: FreeFlyCameraConfig) {
		this.config = {
			maxSpeed: config.maxSpeed ?? 10.0,
			rotationSpeed: config.rotationSpeed ?? 5.0,
			acceleration: config.acceleration ?? 8.0,
			deceleration: config.deceleration ?? 8.0,
			allowYMovement: config.allowYMovement ?? true,
		};
	}

	execute(context: BehaviorContext): void {
		// NOTA: Usamos cameraRef en lugar de groupRef (puedes tiparlo como THREE.Object3D)
		const { groupRef, intent, delta } = context;
		const camera = groupRef.current as THREE.PerspectiveCamera | THREE.Object3D;

		if (!camera) return;

		// 1. Calcular velocidad suave (REUTILIZAMOS LA UTILIDAD)
		const targetSpeed =
			this.config.maxSpeed * (intent.active ? intent.speed : 0);
		this.currentSpeed = applySmoothSpeed(
			this.currentSpeed,
			targetSpeed,
			delta,
			this.config.acceleration,
			this.config.deceleration,
		);

		// 2. Mover en XYZ (DIFERENCIA CLAVE CON EL PERSONAJE)
		const moveDistance = this.currentSpeed * delta;
		camera.position.x += intent.direction.x * moveDistance;

		if (this.config.allowYMovement) {
			camera.position.y += intent.direction.y * moveDistance;
		}

		camera.position.z += intent.direction.z * moveDistance;

		// 3. Rotar hacia el movimiento (opcional, REUTILIZAMOS LA UTILIDAD)
		if (intent.active && this.config.rotationSpeed > 0) {
			const targetRotation = Math.atan2(intent.direction.x, intent.direction.z);
			camera.rotation.y = lerpAngle(
				camera.rotation.y,
				targetRotation,
				this.config.rotationSpeed * delta,
			);
		}

		// 4. NO llamamos a animationManager.setSpeed() (DIFERENCIA CLAVE)
	}

	onEnter() {
		this.currentSpeed = 0;
	}
	onExit() {}
	needsUpdate(newConfig: FreeFlyCameraConfig) {
		return this.config.maxSpeed !== newConfig.maxSpeed;
	}
}
