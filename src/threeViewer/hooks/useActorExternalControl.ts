// hooks/useActorExternalControl.ts
import { useEffect, useCallback, useRef, useState } from "react";
import type { Group } from "three";
import type { AnimationOrchestrator } from "src/threeViewer/types/animation/animation.types.old";
import { useActorStore } from "src/threeViewer/store/actor/actorStore";

interface UseActorExternalControlProps {
	actorId: string;
	enabled: boolean;
	animationOrchestrator: AnimationOrchestrator;
	groupRef: React.RefObject<Group>;
}

export interface UseActorExternalControlReturn {
	isActive: boolean;
	moveForward: (speed?: number) => void;
	moveBackward: (speed?: number) => void;
	rotateLeft: (speed?: number) => void;
	rotateRight: (speed?: number) => void;
	stopMovement: () => void;
}

// Movement constants
const DEFAULT_MOVE_SPEED = 0.1;
const DEFAULT_ROTATE_SPEED = 0.05;
// ✅ Cooldown between state transitions to prevent thrashing
// Must be longer than the transition animation time
const TRANSITION_COOLDOWN = 300; // ms

export const useActorExternalControl = (
	props: UseActorExternalControlProps,
): UseActorExternalControlReturn => {
	const { actorId, enabled, animationOrchestrator, groupRef } = props;

	// Store
	const { setControlMode, getActorState } = useActorStore();

	// State refs
	const [isActive, setIsActive] = useState(false);
	const movementRef = useRef({
		forward: false,
		backward: false,
		rotateLeft: false,
		rotateRight: false,
		speed: DEFAULT_MOVE_SPEED,
		rotateSpeed: DEFAULT_ROTATE_SPEED,
	});
	// ✅ Track last transition time to prevent thrashing
	const lastTransitionTimeRef = useRef(0);
	// ✅ Track previous movement state for recovery after attacks
	const previousMovementStateRef = useRef<"idle" | "walking" | "running">(
		"idle",
	);

	// Handle keyboard input
	useEffect(() => {
		if (!enabled) return;

		const handleKeyDown = (event: KeyboardEvent) => {
			// Only respond if this actor should be controlled
			const actorState = getActorState(actorId);
			if (actorState?.isPlayingTimeline) return;

			switch (event.code) {
				case "KeyW":
				case "ArrowUp":
					movementRef.current.forward = true;
					setControlMode(actorId, "EXTERNAL_CONTROL");
					setIsActive(true);
					break;
				case "KeyS":
				case "ArrowDown":
					movementRef.current.backward = true;
					setControlMode(actorId, "EXTERNAL_CONTROL");
					setIsActive(true);
					break;
				case "KeyA":
				case "ArrowLeft":
					movementRef.current.rotateLeft = true;
					setControlMode(actorId, "EXTERNAL_CONTROL");
					setIsActive(true);
					break;
				case "KeyD":
				case "ArrowRight":
					movementRef.current.rotateRight = true;
					setControlMode(actorId, "EXTERNAL_CONTROL");
					setIsActive(true);
					break;
				case "Space":
					// Play attack animation
					animationOrchestrator.transitionTo("attacking");
					break;
				case "ShiftLeft":
					// Run mode
					movementRef.current.speed = DEFAULT_MOVE_SPEED * 2;
					break;
			}
		};

		const handleKeyUp = (event: KeyboardEvent) => {
			switch (event.code) {
				case "KeyW":
				case "ArrowUp":
					movementRef.current.forward = false;
					break;
				case "KeyS":
				case "ArrowDown":
					movementRef.current.backward = false;
					break;
				case "KeyA":
				case "ArrowLeft":
					movementRef.current.rotateLeft = false;
					break;
				case "KeyD":
				case "ArrowRight":
					movementRef.current.rotateRight = false;
					break;
				case "ShiftLeft":
					movementRef.current.speed = DEFAULT_MOVE_SPEED;
					break;
			}

			// Check if all keys are released
			const { forward, backward, rotateLeft, rotateRight } =
				movementRef.current;
			if (!forward && !backward && !rotateLeft && !rotateRight) {
				setIsActive(false);
				setControlMode(actorId, "IDLE");
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		window.addEventListener("keyup", handleKeyUp);

		return () => {
			window.removeEventListener("keydown", handleKeyDown);
			window.removeEventListener("keyup", handleKeyUp);
		};
	}, [actorId, enabled, animationOrchestrator, setControlMode, getActorState]);

	// Animation state management based on movement
	useEffect(() => {
		if (!enabled) return;

		const checkMovementState = () => {
			const actorState = getActorState(actorId);
			if (actorState?.isPlayingTimeline) return;

			const { forward, backward } = movementRef.current;
			const currentState = animationOrchestrator.getCurrentState();
			const isMovementActive = forward || backward;

			// ✅ Check if we're in a transient state (attacking, dying)
			const isTransientState =
				currentState === "attacking" || currentState === "dying";

			// ✅ If currently in a transient state, don't override with movement
			// But track what the movement state should be for recovery
			if (isTransientState) {
				// Track intended movement state for recovery after attack
				if (isMovementActive) {
					previousMovementStateRef.current = "running";
				}
				return;
			}

			// ✅ Apply transition cooldown to prevent thrashing
			const now = Date.now();
			if (now - lastTransitionTimeRef.current < TRANSITION_COOLDOWN) {
				return;
			}

			// ✅ If movement is active, ensure we're in running/walking state
			if (isMovementActive) {
				if (currentState !== "running" && currentState !== "walking") {
					lastTransitionTimeRef.current = now;
					previousMovementStateRef.current = "running";
					animationOrchestrator.transitionTo("running");
				}
			}
			// ✅ If no movement and we're in a movement state, return to idle
			else if (currentState === "running" || currentState === "walking") {
				lastTransitionTimeRef.current = now;
				previousMovementStateRef.current = "idle";
				animationOrchestrator.transitionTo("idle");
			}
		};

		// ✅ Reduced interval for more responsive state transitions
		const interval = setInterval(checkMovementState, 50);
		return () => clearInterval(interval);
	}, [actorId, enabled, animationOrchestrator, getActorState]);

	// Movement update loop (called from parent via ref or manual trigger)
	const updateMovement = useCallback(() => {
		const group = groupRef.current;
		if (!group || !enabled) return;

		const actorState = getActorState(actorId);
		if (actorState?.isPlayingTimeline) return;

		const { forward, backward, rotateLeft, rotateRight, speed, rotateSpeed } =
			movementRef.current;

		// Movement
		if (forward || backward) {
			const direction = forward ? 1 : -1;
			const moveDistance = speed * direction;

			// Get current rotation
			const rotation = group.rotation.y;

			// Calculate movement direction based on rotation
			group.position.x += Math.sin(rotation) * moveDistance;
			group.position.z -= Math.cos(rotation) * moveDistance;
		}

		// Rotation
		if (rotateLeft || rotateRight) {
			const direction = rotateLeft ? 1 : -1;
			group.rotation.y += rotateSpeed * direction;
		}
	}, [actorId, enabled, groupRef, getActorState]);

	// Manual control functions
	const moveForward = useCallback(
		(speed?: number) => {
			const group = groupRef.current;
			if (!group) return;

			const moveSpeed = speed || DEFAULT_MOVE_SPEED;
			const rotation = group.rotation.y;
			group.position.x += Math.sin(rotation) * moveSpeed;
			group.position.z -= Math.cos(rotation) * moveSpeed;
		},
		[groupRef],
	);

	const moveBackward = useCallback(
		(speed?: number) => {
			const group = groupRef.current;
			if (!group) return;

			const moveSpeed = speed || DEFAULT_MOVE_SPEED;
			const rotation = group.rotation.y;
			group.position.x -= Math.sin(rotation) * moveSpeed;
			group.position.z += Math.cos(rotation) * moveSpeed;
		},
		[groupRef],
	);

	const rotateLeft = useCallback(
		(speed?: number) => {
			const group = groupRef.current;
			if (!group) return;

			const rotateSpeed = speed || DEFAULT_ROTATE_SPEED;
			group.rotation.y += rotateSpeed;
		},
		[groupRef],
	);

	const rotateRight = useCallback(
		(speed?: number) => {
			const group = groupRef.current;
			if (!group) return;

			const rotateSpeed = speed || DEFAULT_ROTATE_SPEED;
			group.rotation.y -= rotateSpeed;
		},
		[groupRef],
	);

	const stopMovement = useCallback(() => {
		movementRef.current = {
			forward: false,
			backward: false,
			rotateLeft: false,
			rotateRight: false,
			speed: DEFAULT_MOVE_SPEED,
			rotateSpeed: DEFAULT_ROTATE_SPEED,
		};
		setIsActive(false);
		setControlMode(actorId, "IDLE");
	}, [actorId, setControlMode]);

	// Expose updateMovement for useFrame
	return {
		isActive,
		moveForward,
		moveBackward,
		rotateLeft,
		rotateRight,
		stopMovement,
		// Internal method to be called by parent component's useFrame
		_updateMovement: updateMovement,
	} as UseActorExternalControlReturn & { _updateMovement: () => void };
};
