import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.tsx";

import { useSceneStore } from "threeViewer/store/scene/sceneStore";
import type { Scene } from "threeViewer/store/scene/sceneStore";
import { useModelStore } from "threeViewer/store/model/modelStore";
import xenomorphCharacter from "config/characters/xenomorph.json";
import scenesFile from "config/scenes/scenes.json";

useModelStore.getState().setModels([xenomorphCharacter]);
useSceneStore.getState().addScenesFile(scenesFile as Record<string, Scene>);

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
