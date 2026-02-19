import { useRef } from "react";

import { CanvasScene } from "threeViewer/components/scene/CanvasScene";
import { Director } from "threeViewer/components/director/director";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { Color, MathUtils } from "three";

import { Actor } from "threeViewer/components/actors/Actor";
import { xenomorphAnimationGraph } from "threeViewer/config/characters/xenomorphAnimation";

// import { chapter1Timeline } from "threeViewer/config/timelines/chapter1";

import type { PerspectiveCamera as PerspectiveCameraType } from "three";
// import type { ActorRef, ActorControlMode } from "threeViewer/types/actor.types";
// import { AnimatedCharacter } from "./components/characters/AnimatedCharacter";

import "./Scene3dDemoStyles.css";

export const Scene3dDemo: React.FC = () => {
	const camerarRef = useRef<PerspectiveCameraType | null>(null);

	const animationChangeHandler: (
		state: string,
		animation: string | null
	) => void = (state: string, animation: string | null) => {
		console.log(`State changed to: ${state}, Animation: ${animation}`);
	};

	// const modeChangeHandler = (mode: ActorControlMode) => {
	// 	console.log(`Control mode changed to: ${mode}`);
	// };

	return (
		<div className="object3d__canvas">
			<CanvasScene fallback={null}>
				<mesh
					name="ground"
					rotation={[MathUtils.degToRad(-90), 0, 0]}
					receiveShadow>
					<planeGeometry args={[500, 500]} />
					<meshStandardMaterial
						color={new Color("#3f6d21").convertLinearToSRGB()}
					/>
				</mesh>
				<Director timeLine={[]}>
					<Actor
						actorId="xenomorph-1"
						model="src/assets/models/xenomorph.glb"
						enableExternalControls={true}
						characterAnimationGraph={xenomorphAnimationGraph}
						onStateChange={(state: string, animation: string | null) =>
							animationChangeHandler(state, animation)
						}
					/>

					<PerspectiveCamera
						ref={camerarRef}
						far={2000}
						fov={60}
						makeDefault
						near={0.1}
						position={[0, 3, 6]}
					/>
					<OrbitControls enableZoom={false} target={[0, 3, 0]} />

					{/* <hemisphereLight
						color="#87CEEB"
						intensity={0.3}
						groundColor="#362907"
					/> */}
					<directionalLight
						castShadow
						position={[2.5, 8, 5]}
						intensity={0.5}
						shadow-mapSize-width={1024}
						shadow-mapSize-height={1024}
						shadow-camera-far={50}
						shadow-camera-left={-10}
						shadow-camera-right={10}
						shadow-camera-top={10}
						shadow-camera-bottom={-10}
					/>
					<pointLight
						position={[-10, 0, -20]}
						color="#eef4aa"
						intensity={0.5}
					/>
				</Director>
				<ambientLight intensity={0.3} />
			</CanvasScene>
		</div>
	);
};
