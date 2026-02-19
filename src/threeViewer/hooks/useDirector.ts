// hooks/useDirector.js
import { useFrame } from "@react-three/fiber";
import { useDirectorStore } from "threeViewer/store/directorStore";

export const useDirector = () => {
	const store = useDirectorStore();
	const { processEvents, isPlaying } = store;

	// Integración con el loop de render de Three.js
	useFrame((_, delta) => {
		if (isPlaying) {
			processEvents(delta);
		}
	});

	return store;
};
