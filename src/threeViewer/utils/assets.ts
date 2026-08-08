import type { GLTF } from "three-stdlib";
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";

import * as THREE from "three";

export const cloneModel = (gltf: GLTF) => {
	try {
		return SkeletonUtils.clone(gltf.scene) as THREE.Object3D;
	} catch (error) {
		console.error("[ModelStore] Error cloning scene:", error);
		return gltf.scene.clone();
	}
};

export const getModelAnimations = (gltf: GLTF) => {
	return gltf?.animations?.map((clip) => clip.clone()) || [];
};
export const getModelAnimationsLength = (gltf: GLTF) => {
	return gltf?.animations.length;
};
