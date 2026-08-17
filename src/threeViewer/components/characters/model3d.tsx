import React, {
	Suspense,
	useRef,
	forwardRef,
} from "react";
import * as THREE from "three";
import type { Vector3, Euler } from "three";
import { useGLTF } from "@react-three/drei";

interface Model3dProps {
	model: string;
	rotation?: Euler | [x: number, y: number, z: number];
	position?: Vector3 | [x: number, y: number, z: number];
	scale?: Vector3 | [x: number, y: number, z: number];
}

export const Model3d = forwardRef<any, Model3dProps>((props, _ref) => {
	const {
		model,
		position = [0, 0, 0],
		rotation = [0, 0, 0],
		scale = [1, 1, 1],
	} = props;

	const groupRef = useRef<THREE.Group>(null);

	// Load the GLB model using useGLTF hook (handles both GLTF and GLB)
	const gltf = useGLTF(model, true);
	const scene = gltf instanceof Array ? gltf[0].scene : gltf.scene;

	return (
		<group ref={groupRef} position={position} rotation={rotation} scale={scale}>
			<primitive receiveShadow castShadow object={scene} />
		</group>
	);
});

// Wrapper component with suspense fallback
export const Model3dWrapper: React.FC<Model3dProps> = (props) => {
	return (
		<Suspense
			fallback={
				<group position={props.position || [0, 0, 0]}>
					<mesh>
						<boxGeometry args={[1, 1, 1]} />
						<meshBasicMaterial color="gray" wireframe />
					</mesh>
				</group>
			}>
			<Model3d {...props} />
		</Suspense>
	);
};
