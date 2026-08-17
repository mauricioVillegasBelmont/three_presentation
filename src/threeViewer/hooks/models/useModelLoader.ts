import { useCallback, useEffect, useState } from "react";
import { useGLTF } from "@react-three/drei";

import { useModelStore } from "threeViewer/store/model/modelStore";

export function useModelLoader() {
	const [isReady, setIsReady] = useState(false);

	const models = useModelStore((state) => state.getAllModels());

	const initModelPreloading = useCallback(() => {
		const modelsToLoad = Object.values(models).filter((m) => m.file);
		const loadPromises = modelsToLoad.map((model) => {
			return new Promise<void>((resolve) => {
				if (model.file) {
					useGLTF.preload(model.file, true, true, (loader) => {
						loader.manager.onLoad = () => {
							resolve();
						};
					});
				} else {
					resolve();
				}
			});
		});

		Promise.all(loadPromises).then(() => {
			setIsReady(true);
		});
	}, [models]);

	useEffect(() => {
		initModelPreloading();
	}, []);
	return { isReady };
}
