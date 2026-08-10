import { useEffect, useRef } from "react";
import { useModelStore } from "src/threeViewer/store/model/modelStore";
// import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { GLTFLoader } from "three-stdlib";

export function useModelEngine() {
	const models = useModelStore((state) => state.getAllModels());
	const updateModelGLTF = useModelStore((state) => state.updateModelGLTF);

	const loadingQueue = useRef<Set<string>>(new Set());

	const modelList = Object.values(models);
	const modelsWithFile = modelList.filter((m) => m.file);

	const hasModels = modelsWithFile.length > 0;
	const isReady = hasModels && modelsWithFile.every((m) => Boolean(m.gltf));
	const isLoading = hasModels && !isReady;

	useEffect(() => {
		const loader = new GLTFLoader();

		const modelsToLoad = modelList.filter(
			(m) => m.file && !m.gltf && !loadingQueue.current.has(m.modelId),
		);

		modelsToLoad.forEach((model) => {
			loadingQueue.current.add(model.modelId);

			loader
				.loadAsync(model.file)
				.then((gltf) => {
					updateModelGLTF(model.modelId, gltf);
				})
				.catch((error) => {
					console.error(`Error cargando modelo ${model.modelId}:`, error);
				})
				.finally(() => {
					loadingQueue.current.delete(model.modelId);
				});
		});
	}, [modelList, updateModelGLTF]);

	return { isReady, isLoading, models };
}
