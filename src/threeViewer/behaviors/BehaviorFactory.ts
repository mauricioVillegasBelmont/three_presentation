// behaviors/BehaviorFactory.ts
import type { LocomotionBehavior } from "./LocomotionBehavior";
import { ProceduralFaceMovementBehavior } from "./ProceduralFaceMovementBehavior";
import { RootMotionBehavior } from "./RootMotionBehavior";
import type {
	LocomotionConfig,
	ProceduralFaceMovementConfig,
	RootMotionConfig,
} from "src/threeViewer/types/locomotion/locomotion.types";

/**
 * Factory para crear behaviors de locomoción basado en la configuración del JSON
 * Patrón Factory: encapsula la lógica de creación de objetos
 */
export class BehaviorFactory {
	/**
	 * Crear un behavior basado en la configuración
	 */
	create(config: LocomotionConfig): LocomotionBehavior {
		switch (config.behavior) {
			case "proceduralFaceMovement":
				return new ProceduralFaceMovementBehavior(
					config.config as ProceduralFaceMovementConfig,
				);

			case "rootMotion":
				return new RootMotionBehavior(config.config as RootMotionConfig);

			default:
				console.warn(
					`[BehaviorFactory] Unknown behavior: ${config.behavior}. Falling back to proceduralFaceMovement.`,
				);
				// Fallback seguro
				return new ProceduralFaceMovementBehavior({
					maxSpeed: 5.0,
					rotationSpeed: 8.0,
				});
		}
	}
}
