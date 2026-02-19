// utils/filterAnimationTracks.ts
import type { AnimationClip, Object3D, SkinnedMesh } from "three";

/**
 * Recursively collects all bone names from a scene hierarchy.
 * Includes bones from SkinnedMesh skeletons.
 */
const collectBoneNames = (obj: Object3D, boneNames: Set<string> = new Set()): Set<string> => {
	// Check if this object is a SkinnedMesh
	if ((obj as SkinnedMesh).isSkinnedMesh) {
		const skinnedMesh = obj as SkinnedMesh;
		// Check if skeleton exists and has bones
		if (skinnedMesh.skeleton && skinnedMesh.skeleton.bones) {
			for (const bone of skinnedMesh.skeleton.bones) {
				if (bone.name) {
					boneNames.add(bone.name);
				}
			}
		}
	}

	// Also add the object's own name if it might be a bone
	if (obj.name) {
		boneNames.add(obj.name);
	}

	// Recurse through children
	for (const child of obj.children) {
		collectBoneNames(child, boneNames);
	}

	return boneNames;
};

/**
 * Filters animation clip tracks to only include tracks that target existing bones/nodes
 * in the scene hierarchy.
 *
 * @param clip - The animation clip to filter
 * @param boneNames - Set of bone names to check against
 * @returns A new AnimationClip with only valid tracks, or null if no valid tracks remain
 */
export const filterAnimationTracks = (
	clip: AnimationClip,
	boneNames: Set<string>
): AnimationClip | null => {
	const validTracks: typeof clip.tracks = [];

	for (const track of clip.tracks) {
		// Track name format: "boneName.propertyPath" (e.g., "Bone_Root.position")
		const trackName = track.name;
		const boneName = trackName.split(".")[0];

		// Check if the bone exists in the collected bone names
		if (boneNames.has(boneName)) {
			validTracks.push(track);
		} else {
			// Only warn for position/quaternion/scale tracks (the ones that cause visible issues)
			if (trackName.includes(".position") || trackName.includes(".quaternion") || trackName.includes(".scale")) {
				console.debug(
					`[FilterAnimation] Track "${trackName}" removed - bone "${boneName}" not found`
				);
			}
		}
	}

	// Return null if no valid tracks remain
	if (validTracks.length === 0) {
		console.warn(
			`[FilterAnimation] Clip "${clip.name}" has no valid tracks - skipping`
		);
		return null;
	}

	// Return original clip if all tracks are valid
	if (validTracks.length === clip.tracks.length) {
		return clip;
	}

	// Create a new clip with only valid tracks
	const filteredClip = clip.clone();
	filteredClip.tracks = validTracks;

	console.log(
		`[FilterAnimation] Clip "${clip.name}": ${validTracks.length}/${clip.tracks.length} tracks kept`
	);

	return filteredClip;
};

/**
 * Filters all animation clips in an array to only include clips with valid tracks.
 *
 * @param clips - Array of animation clips to filter
 * @param boneNames - Set of bone names to check against
 * @returns Array of filtered animation clips
 */
export const filterAnimationClips = (
	clips: AnimationClip[],
	boneNames: Set<string>
): AnimationClip[] => {
	console.log(
		`[FilterAnimation] Filtering ${clips.length} clips against ${boneNames.size} bones`
	);

	return clips
		.map((clip) => filterAnimationTracks(clip, boneNames))
		.filter((clip): clip is AnimationClip => clip !== null);
};

/**
 * Utility to collect bone names from a scene for use with filterAnimationClips.
 */
export const getBoneNamesFromScene = (root: Object3D): Set<string> => {
	return collectBoneNames(root);
};
