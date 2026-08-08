// hooks/animation/useAnimationResolver.ts
// Hook for resolving animation names using aliases and pattern matching

import { useCallback } from "react";
import type { AnimationAction } from "three";
import type { AnimationsConfig, StatesConfig } from "src/threeViewer/types";

interface UseAnimationResolverReturn {
	/** Resolve animation name using aliases and pattern matching */
	resolveAnimationName: (name: string) => string | null;
	/** Get all animations for a specific state */
	getAllStateAnimations: (stateName: string) => string[] | null;
	/** Get animation configuration with optional overrides */
	getAnimationConfig: (
		animationName: string,
		override?: Partial<Omit<AnimationItem, "state">>,
	) => Required<AnimationItem> | null;
	/** Get state configuration with optional overrides */
	getStateConfig: (
		stateName: string,
		override?: Partial<StateItemConfig>,
	) => Required<StateItemConfig> | null;
	/** Select animation by probability from a list */
	getAnimationByProbability: (
		animationNames: string[],
		config: WeightProbabilityConfig,
	) => string;
}

interface UseAnimationResolverParams {
	animationAliases: Record<string, string>;
	animationsConfig: AnimationsConfig | null;
	statesConfig: StatesConfig | null;
	/** Three.js actions map from useAnimations */
	actions: Record<string, AnimationAction | null>;
	/** Animation clip names from useAnimations */
	names: string[];
}

// Type imports
import type {
	AnimationItem,
	StateItemConfig,
	WeightProbabilityConfig,
} from "threeViewer/types";

/**
 * Hook for animation name resolution and configuration lookup
 *
 * Provides:
 * - Alias resolution (logical name -> GLB animation name)
 * - Pattern matching (partial name -> full animation name)
 * - Configuration lookup (animation config, state config)
 * - Probability-based selection
 */
export const useAnimationResolver = ({
	animationAliases,
	animationsConfig,
	statesConfig,
	actions,
	names,
}: UseAnimationResolverParams): UseAnimationResolverReturn => {
	/**
	 * Resolve animation name using multiple strategies:
	 * 1. Direct match - name exists in actions
	 * 2. Alias lookup - name maps to GLB animation via aliases
	 * 3. Pattern match - name is contained in a GLB animation name
	 */
	const resolveAnimationName = useCallback(
		(name: string): string | null => {
			if (!name) {
				return null;
			}
			// 1. Direct match
			if (actions[name]) {
				return name;
			}

			// 2. Alias lookup
			if (animationAliases?.[name]) {
				const aliasedName = animationAliases[name];
				if (actions[aliasedName]) {
					return aliasedName;
				}
			}

			// 3. Pattern match - search for animation containing the logical name
			const lowerName = name.toLowerCase();
			const patternMatch = names.find((n) =>
				n.toLowerCase().includes(lowerName),
			);
			if (patternMatch && actions[patternMatch]) {
				return patternMatch;
			}

			return null;
		},
		[actions, animationAliases, names],
	);

	/**
	 * Get all animation names that belong to a specific state
	 */
	const getAllStateAnimations = useCallback(
		(stateName: string): string[] | null => {
			if (
				!statesConfig ||
				typeof statesConfig !== "object" ||
				!Object.keys(statesConfig).includes(stateName)
			)
				return null;
			return Object.keys(animationsConfig as AnimationsConfig).filter(
				(key: string) =>
					(animationsConfig as AnimationsConfig)[key].state === stateName,
			);
		},
		[animationsConfig, statesConfig],
	);

	/**
	 * Get animation configuration with optional overrides
	 */
	const getAnimationConfig = useCallback(
		(
			animationName: string,
			override: Partial<Omit<AnimationItem, "state">> = {},
		): Required<AnimationItem> | null => {
			if (!animationsConfig || !animationsConfig[animationName]) return null;
			const defaultAnim: Omit<AnimationItem, "state"> = {
				timeScale: 1,
				loop: false,
				allowRestart: false,
				weight: 1,
			};
			return {
				...defaultAnim,
				...animationsConfig[animationName],
				...override,
			} as Required<AnimationItem>;
		},
		[animationsConfig],
	);

	/**
	 * Get state configuration with optional overrides
	 */
	const getStateConfig = useCallback(
		(
			stateName: string,
			override: Partial<StateItemConfig> = {},
		): Required<StateItemConfig> | null => {
			if (!statesConfig || !statesConfig[stateName]) return null;
			const defaultState: Partial<StateItemConfig> = {
				defaultAnimation: null,
				probability: false,
				transitions: {},
				allowsAnimationPersistence: true,
			};
			return {
				...defaultState,
				...statesConfig[stateName],
				...override,
			} as Required<StateItemConfig>;
		},
		[statesConfig],
	);

	/**
	 * Select animation by probability from a list
	 */
	const getAnimationByProbability = useCallback(
		(animationNames: string[], config: WeightProbabilityConfig): string => {
			// Identify items without assigned weight
			const missingItems = animationNames.filter(
				(s) => !Object.prototype.hasOwnProperty.call(config, s),
			);

			// Warn about unassigned weights (treated as 0)
			if (missingItems.length > 0) {
				console.warn(
					`The following items have no assigned weight and will have weight 0: ${missingItems.join(
						", ",
					)}`,
				);
			}

			// Validate no negative weights
			const negativeItems = animationNames.filter((s) => (config[s] || 0) < 0);
			if (negativeItems.length > 0) {
				throw new Error(
					`Weights cannot be negative: ${negativeItems.join(", ")}`,
				);
			}

			// Calculate total weight
			const totalWeight = animationNames.reduce(
				(sum, item) => sum + (config[item] || 0),
				0,
			);

			if (totalWeight === 0) {
				throw new Error("Total weight cannot be 0");
			}

			// Select element based on relative weights
			const random = Math.random() * totalWeight;
			let cumulativeWeight = 0;

			for (const item of animationNames) {
				cumulativeWeight += config[item] || 0;
				if (random < cumulativeWeight) {
					return item;
				}
			}

			// Fallback for rounding errors
			const validItems = animationNames.filter((s) => (config[s] || 0) > 0);
			return validItems[validItems.length - 1];
		},
		[],
	);

	return {
		resolveAnimationName,
		getAllStateAnimations,
		getAnimationConfig,
		getStateConfig,
		getAnimationByProbability,
	};
};
