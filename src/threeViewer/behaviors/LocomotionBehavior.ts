import type { BehaviorContext } from "src/threeViewer/types/locomotion/locomotion.types";

/**
 * Interfaz que todos los behaviors de locomoción deben implementar
 * Patrón Strategy: cada behavior encapsula su lógica de movimiento y rotación
 */
export interface LocomotionBehavior {
	/**
	 * Ejecutar la lógica del behavior en cada frame
	 */
	execute(context: BehaviorContext): void;

	/**
	 * Lifecycle: llamado cuando el behavior se activa (cambio de estado)
	 */
	onEnter?(context: BehaviorContext): void;

	/**
	 * Lifecycle: llamado cuando el behavior se desactiva (cambio de estado)
	 */
	onExit?(context: BehaviorContext): void;

	/**
	 * Lifecycle: llamado en cada frame, incluso sin movimiento activo
	 * Útil para comportamientos pasivos (ej: idle breathing)
	 */
	onUpdate?(context: BehaviorContext): void;

	/**
	 * Verificar si el behavior necesita ser recreado (cambio de configuración)
	 */
	needsUpdate?(newConfig: any): boolean;
}
