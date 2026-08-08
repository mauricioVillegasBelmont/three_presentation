import { useEffect, useState } from "react";
import { useModelStore } from "src/threeViewer/store/model/modelStore";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
// import { useModelStore } from "threeViewer/hooks/models/useModelStore"; // Tu store de zustand

export function useModelEngine() {
	// 1. Leer configuraciones del store
	const models = useModelStore((state) => state.getAllModels());
	const updateModelGLTF = useModelStore((state) => state.updateModelGLTF);

	const [isReady, setIsReady] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	useEffect(() => {
		// Filtrar solo los modelos que tienen archivo pero aún no tienen el gltf cargado
		const modelsToLoad = Object.values(models).filter((m) => m.file && !m.gltf);

		// Si no hay nada que cargar, verificamos si ya estamos listos
		if (modelsToLoad.length === 0) {
			const hasModels = Object.keys(models).length > 0;
			const allLoaded = Object.values(models).every((m) => !m.file || m.gltf);
			if (hasModels && allLoaded) {
				setIsReady(true);
			}
			return;
		}

		setIsLoading(true);
		const loader = new GLTFLoader();
		let loadedCount = 0;

		// 2. Cargar modelos tomando registro del store
		modelsToLoad.forEach((model) => {
			loader.load(
				model.file,
				(gltf) => {
					// Actualizamos el store con el GLTF cargado
					updateModelGLTF(model.modelId, gltf);

					loadedCount++;
					if (loadedCount === modelsToLoad.length) {
						setIsLoading(false);
						setIsReady(true); // 3. Escena lista para renderizar
					}
				},
				undefined, // El progress callback es opcional aquí, useProgress de Drei lo capta globalmente
				(error) => {
					console.error(`Error cargando modelo ${model.modelId}:`, error);
					loadedCount++; // Evitamos que se bloquee si uno falla
				},
			);
		});

		// Cleanup opcional si el componente se desmonta
		return () => {
			// loader.manager = ... (cancelar cargas si fuera necesario)
		};
	}, [models, updateModelGLTF]);

	return { isReady, isLoading, models };
}
