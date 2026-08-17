import type { GLTF } from "three-stdlib";
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";

import * as THREE from "three";

export const cloneModel = (scene: GLTF["scene"]) => {
	try {
		return SkeletonUtils.clone(scene) as THREE.Object3D;
	} catch (error) {
		console.error("[ModelStore] Error cloning scene:", error);
		return scene.clone();
	}
};
