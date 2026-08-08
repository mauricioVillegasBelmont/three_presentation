// behaviors/RootMotionBehavior.ts
import * as THREE from "three";
import type { LocomotionBehavior } from "./LocomotionBehavior";
import type {
	BehaviorContext,
	RootMotionConfig,
} from "src/threeViewer/types/locomotion/locomotion.types";

/**
 * Behavior para movimiento basado en animación (root motion)
 * Extrae el desplazamiento del root bone de la animación
 * Ideal para: ataques cinemáticos, movimientos complejos
 */
export class RootMotionBehavior implements LocomotionBehavior {
	private config: RootMotionConfig;
	private lastRootPosition: THREE.Vector3 = new THREE.Vector3();

	constructor(config: RootMotionConfig) {
		this.config = {
			extractRotation: config.extractRotation ?? true,
			rotationSpeed: config.rotationSpeed ?? 8.0,
			compensation: config.compensation ?? new THREE.Vector3(0, 0, 0),
		};
	}

	execute(context: BehaviorContext): void {
		const { groupRef, animationManager, delta } = context;

		if (!groupRef.current) return;

		// 1. Buscar el root bone en la jerarquía
		const rootBone = this.findRootBone(groupRef.current);
		if (!rootBone) return;

		// 2. Calcular delta de posición del root bone
		const currentRootPosition = rootBone.position.clone();
		const rootDelta = currentRootPosition.clone().sub(this.lastRootPosition);
		this.lastRootPosition.copy(currentRootPosition);

		// 3. Aplicar compensación si existe
		if (this.config.compensation) {
			rootDelta.add(this.config.compensation);
		}

		// 4. Aplicar movimiento al grupo
		groupRef.current.position.add(rootDelta);

		// 5. Calcular rotación desde el movimiento (si está habilitado)
		if (this.config.extractRotation && rootDelta.length() > 0.001) {
			const targetRotation = Math.atan2(rootDelta.x, rootDelta.z);
			const currentRotation = groupRef.current.rotation.y;

			const newRotation = this.lerpAngle(
				currentRotation,
				targetRotation,
				(this.config.rotationSpeed ?? 8.0) * delta,
			);
			groupRef.current.rotation.y = newRotation;
		}

		// 6. Resetear posición del root bone (para que no se acumule)
		rootBone.position.set(0, 0, 0);
	}

	onEnter(context: BehaviorContext): void {
		// Resetear última posición al entrar al behavior
		this.lastRootPosition.set(0, 0, 0);
	}

	onExit(context: BehaviorContext): void {
		// Cleanup
	}

	private findRootBone(group: THREE.Group): THREE.Bone | null {
		let rootBone: THREE.Bone | null = null;

		group.traverse((child) => {
			if (child instanceof THREE.Bone && !rootBone) {
				// Buscar el primer hueso que sea hijo directo del root
				if (
					child.parent === group ||
					child.parent?.name?.includes("skeleton")
				) {
					rootBone = child;
				}
			}
		});

		return rootBone;
	}

	private lerpAngle(a: number, b: number, t: number): number {
		const diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
		return a + diff * Math.min(t, 1);
	}
}
