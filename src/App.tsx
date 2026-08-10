import { useEffect } from "react";
import { Scene3dDemo } from "src/Scene3dDemo";
import "./App.css";

import { useSceneStore, type Scene } from "threeViewer/store/scene/sceneStore";
import { useModelStore } from "threeViewer/store/model/modelStore";

import xenomorphCharacter from "config/characters/xenomorph.json";

import scenes from "config/timelines/scenes.json";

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
		setCurrentScene("scene_1_1");
		setModels([xenomorphCharacter]);
	}, [addScene, setCurrentScene, setModels]);

	return <Scene3dDemo />;
}

export default App;
