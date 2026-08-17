// src/Scene3dDemo.tsx
import { Canvas } from "@react-three/fiber";
import { Environment, Grid } from "@react-three/drei";
import GalleryDemo from "./GalleryDemo";
import { ModelInstance } from "threeViewer/components/modelInstance/ModelInstance";
import { CameraInstance } from "threeViewer/components/cameras/CameraInstance";
import { useModelLoader } from "threeViewer/hooks/models/useModelLoader";
import { LoadingModelsScreen } from "threeViewer/components/loaders/LoadingModelsScreen";

const Scene3dDemo: React.FC = () => {
	const { isReady } = useModelLoader();

	if (!isReady) {
		return <LoadingModelsScreen />;
	}

	return (
		<>
			<div className="object3d__canvas">
				<Canvas
					shadows
					camera={{
						position: [0, 8, 8],
						fov: 60,
						far: 50,
						near: 0.1,
					}}
				>
					<Environment preset="city" />
					<Ground />
					<ModelInstance actorId={"player_1"} modelId={"xenomorph-1"} />
					<CameraInstance cameraId={"main_camera"} />
				</Canvas>
			</div>
			<GalleryDemo />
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
	return <Grid position={[0, 1, 0]} args={[10.5, 10.5]} {...gridConfig} />;
}

export default Scene3dDemo;
