// src/App.tsx
import { useEffect } from "react";
import "./App.css";

import { useGalleryStore } from "gallery/store/store";
import { useSceneStore } from "threeViewer/store/scene/sceneStore";
import Scene3dDemo from "./Scene3dDemo";
// import { LoadingAppScreen } from "threeViewer/components/loaders/LoadingAppScreen";

// const Scene3dDemo = lazy(() => import("./Scene3dDemo"));

function App() {
	const setCurrentScene = useSceneStore((state) => state.setCurrentScene);
	const currentPageIndex = useGalleryStore((state) => state.currentPageIndex);
	const currentSection = useGalleryStore((state) => state.currentSection);
	const currentPage = useGalleryStore((state) => state.currentPage);

	useEffect(() => {
		const pageIndex = currentPageIndex() + 1;
		const section = currentSection + 1;
		setCurrentScene(`scene_${section}_${pageIndex}`);
	}, [currentPageIndex, currentSection, setCurrentScene, currentPage]);

	return <Scene3dDemo />;
}

export default App;
