import { useEffect } from "react";
import { Scene3dDemo } from "src/Scene3dDemo";
import "./App.css";

import { useGalleryStore } from "gallery/store/store";

import { useSceneStore, type Scene } from "threeViewer/store/scene/sceneStore";
import { useModelStore } from "threeViewer/store/model/modelStore";

import xenomorphCharacter from "config/characters/xenomorph.json";

import scenes from "config/scenes/scenes.json";

function App() {
	const setModels = useModelStore((state) => state.setModels);
	const addScene = useSceneStore((state) => state.addScene);
	const setCurrentScene = useSceneStore((state) => state.setCurrentScene);

	const currentPageIndex = useGalleryStore(
		(state) => state.currentPageIndex() + 1,
	);
	const currentSection = useGalleryStore((state) => state.currentSection + 1);

	useEffect(() => {
		if (scenes && Object.entries(scenes)) {
			Object.entries(scenes).forEach(([sceneName, scene]) => {
				addScene(sceneName, scene as Scene);
			});
		}

		setModels([xenomorphCharacter]);
	}, [addScene, setCurrentScene, setModels]);

	useEffect(() => {
		setCurrentScene(`scene_${currentSection}_${currentPageIndex}`);
	}, [currentSection, currentPageIndex, setCurrentScene]);

	return <Scene3dDemo />;
}

export default App;
