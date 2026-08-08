import { memo } from "react";
import { Canvas } from "@react-three/fiber";
// import { CanvasScene } from "threeViewer/components/scene/CanvasScene";
// import { Director } from "threeViewer/components/director/director";
import {
	AccumulativeShadows,
	Grid,
	// OrbitControls,
	// PerspectiveCamera,
	RandomizedLight,
	Environment,
} from "@react-three/drei";
// import { Color, MathUtils } from "three";

import { ModelInstance } from "threeViewer/components/modelInstance/ModelInstance";
import { CameraInstance } from "threeViewer/components/cameras/CameraInstance";

import { useModelEngine } from "threeViewer/hooks/models/useModelEngine";

import { LoadingScreen } from "threeViewer/components/loaders/LoadingScreen";

import "./Scene3dDemoStyles.css";
// import { KeyboardController } from "./components/contols/KeyboardController";

export const Scene3dDemo: React.FC = () => {
	// const progress = getLoadingProgress();

	const { isReady, isLoading } = useModelEngine();

	return (
		<>
			<div className="object3d__canvas">
				{isLoading && !isReady ? (
					<LoadingScreen />
				) : (
					<Canvas
						shadows
						camera={{
							position: [0, 8, 8],
							fov: 60,
							far: 2000,
							near: 0.1,
						}}
					>
						<Environment preset="city" />
						<Ground />
						<ModelInstance actorId={"player_1"} modelId={"xenomorph-1"} />
						<CameraInstance />
					</Canvas>
				)}
			</div>
			{/* <KeyboardController actorId={"player_1"} /> */}
		</>
	);
};

function Ground() {
	const gridConfig = {
		cellSize: 0.5,
		cellThickness: 0.5,
		cellColor: "#6f6f6f",
		sectionSize: 3,
		sectionThickness: 1,
		sectionColor: "#9d4b4b",
		fadeDistance: 30,
		fadeStrength: 1,
		followCamera: false,
		infiniteGrid: true,
	};
	return <Grid position={[0, -0.01, 0]} args={[10.5, 10.5]} {...gridConfig} />;
}
const Shadows = memo(() => (
	<AccumulativeShadows
		temporal
		frames={100}
		color="#9d4b4b"
		colorBlend={0.5}
		alphaTest={0.9}
		scale={20}
	>
		<RandomizedLight amount={8} radius={4} position={[5, 5, -10]} />
	</AccumulativeShadows>
));
