import React, {
	Suspense,
	useRef,
	useEffect,
	useState,
	forwardRef,
	useImperativeHandle,
} from "react";
import * as THREE from "three";
import { AnimationClip, AnimationAction } from "three";
import type { Vector3, Euler, AnimationMixer } from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF, Clone } from "@react-three/drei";

interface Model3dProps {
	model: string;
	rotation?: Euler | [x: number, y: number, z: number];
	position?: Vector3 | [x: number, y: number, z: number];
	scale?: Vector3 | [x: number, y: number, z: number];
}

export const Model3d = forwardRef<any, Model3dProps>((props, ref) => {
	const {
		model,
		position = [0, 0, 0],
		rotation = [0, 0, 0],
		scale = [1, 1, 1],
	} = props;

	const groupRef = useRef<THREE.Group>(null);
	const mixerRef = useRef<AnimationMixer | null>(null);
	const [activeAction, setActiveAction] = useState<AnimationAction | null>(
		null
	);

	// Load the GLB model using useGLTF hook (handles both GLTF and GLB)
	const gltf = useGLTF(model, true);

	// Extract animations from the GLTF
	const animations = gltf.animations as AnimationClip[];

	useEffect(() => {
		if (gltf && animations && animations.length > 0) {
			// Create animation mixer
			mixerRef.current = new THREE.AnimationMixer(gltf.scene);

			// Play the specified animation if available
			if (animationName && animations.length > 0) {
				const clip = animations.find((clip) => clip.name === animationName);

				if (clip && mixerRef.current) {
					const action = mixerRef.current.clipAction(clip);

					// Stop any currently active action
					if (activeAction) {
						activeAction.stop();
					}

					// Configure the new action
					action.reset();
					action.setLoop(
						animationLoop ? THREE.LoopRepeat : THREE.LoopOnce,
						animationLoop ? Infinity : 1
					);
					action.clampWhenFinished = !animationLoop;

					// Play the action
					action.play();
					setActiveAction(action);

					// Set up completion callback if not looping
					if (!animationLoop && onAnimationComplete) {
						const onFinished = () => {
							onAnimationComplete();
						};

						mixerRef.current.addEventListener("finished", onFinished);

						return () => {
							if (mixerRef.current) {
								mixerRef.current.removeEventListener("finished", onFinished);
							}
						};
					}
				}
			}
		}

		// Cleanup function
		return () => {
			if (mixerRef.current) {
				mixerRef.current.stopAllAction();
				mixerRef.current = null;
			}
		};
	}, [
		gltf,
		animationName,
		animationLoop,
		onAnimationComplete,
		animations,
		activeAction,
	]);

	// Update animations on each frame
	useFrame((_, delta) => {
		if (mixerRef.current && animationEnabled) {
			mixerRef.current.update(delta);
		}
	});

	return (
		<group ref={groupRef} position={position} rotation={rotation} scale={scale}>
			<Clone receiveShadow castShadow object={gltf.scene} />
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
