import { useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export const useModelLoader = (urls: string | string[]) => {
	return useLoader(GLTFLoader, urls);
};
