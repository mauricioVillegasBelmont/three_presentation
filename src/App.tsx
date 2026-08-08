import { useEffect } from "react";
// import GalleryDemo from "./GalleryDemo";
import { Scene3dDemo } from "threeViewer/Scene3dDemo";
import "./App.css";

import { useSceneStore, type Scene } from "threeViewer/store/scene/sceneStore";
import { useModelStore } from "src/threeViewer/store/model/modelStore";

import xenomorphCharacter from "config/characters/xenomorph.json";

import scenes from "config/timelines/sample.json";

function App() {
	const setModels = useModelStore((state) => state.setModels);
	const addScene = useSceneStore((state) => state.addScene);
	const setCurrentScene = useSceneStore((state) => state.setCurrentScene);

	useEffect(() => {
		if (scenes && Object.entries(scenes)) {
			Object.entries(scenes).forEach(([sceneName, scene]) => {
				addScene(sceneName, scene as Scene);
			});
		}
		setCurrentScene("scene1");
		setModels([xenomorphCharacter]);
	}, []);

	return (
		<>
			<Scene3dDemo />
			{/* <GalleryDemo /> */}
		</>
	);
}

export default App;
