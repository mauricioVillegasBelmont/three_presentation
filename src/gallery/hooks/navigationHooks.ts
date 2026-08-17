import { useState, useEffect, useCallback } from "react";
import { useGalleryStore } from "gallery/store/store";
import type { SwipeDirection } from "gallery/types/types";

// Hook to handle touch and mouse events for swiping
export const useSwipe = () => {
	const handleSwipe = useGalleryStore((state) => state.handleSwipe);
	const [touches, setTouches] = useState({
		startX: null as number | null,
		startY: null as number | null,
		endX: null as number | null,
		endY: null as number | null,
	});

	const touchStart = useCallback((clientX: number, clientY: number) => {
		setTouches({
			startX: clientX,
			startY: clientY,
			endX: null,
			endY: null,
		});
	}, []);

	const touchEnd = useCallback(
		(clientX: number, clientY: number) => {
			if (touches.startX === null || touches.startY === null) return;

			setTouches((prev) => ({
				...prev,
				endX: clientX,
				endY: clientY,
			}));

			const diffX = (touches.startX || 0) - clientX;
			const diffY = (touches.startY || 0) - clientY;

			let direction: SwipeDirection = null;

			if (Math.abs(diffX) > Math.abs(diffY)) {
				// Horizontal swipe
				if (Math.abs(diffX) > window.innerWidth * 0.2) {
					direction = diffX > 0 ? "right" : "left";
				}
			} else {
				// Vertical swipe
				if (Math.abs(diffY) > window.innerHeight * 0.2) {
					direction = diffY > 0 ? "down" : "up";
				}
			}
			if (direction) {
				handleSwipe(direction);
			}
		},
		[touches, handleSwipe],
	);

	return { touchStart, touchEnd };
};

// Hook to handle keyboard navigation
export const useKeyboardNavigation = () => {
	const handleSwipe = useGalleryStore((state) => state.handleSwipe);

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			switch (event.key) {
				case "ArrowUp":
				case "PageUp":
					handleSwipe("up");
					break;
				case "ArrowDown":
				case "PageDown":
					handleSwipe("down");
					break;
				case "ArrowLeft":
				case "Home":
					handleSwipe("left");
					break;
				case "ArrowRight":
				case "End":
					handleSwipe("right");
					break;
				default:
					break;
			}
		};

		window.addEventListener("keydown", handleKeyDown);

		return () => {
			window.removeEventListener("keydown", handleKeyDown);
		};
	}, [handleSwipe]);
};

// Hook to handle wheel navigation
export const useWheelNavigation = () => {
	const handleSwipe = useGalleryStore((state) => state.handleSwipe);
	const isAnimating = useGalleryStore((state) => state.isAnimating);

	useEffect(() => {
		const handleWheel = (event: WheelEvent) => {
			// Prevent scrolling when animation is in progress
			if (isAnimating) {
				event.preventDefault();
				return;
			}

			// Check if the event target has data-avoid-scroll attribute
			const target = event.target as Element;
			const closestAvoidScroll = target.closest("[data-avoid-scroll]");
			if (closestAvoidScroll) return;

			let direction: SwipeDirection = null;

			if (event.deltaY > 0 && event.deltaX === 0) direction = "down";
			if (event.deltaY < 0 && event.deltaX === 0) direction = "up";
			if (event.deltaY === 0 && event.deltaX < 0) direction = "left";
			if (event.deltaY === 0 && event.deltaX > 0) direction = "right";

			if (direction) {
				event.preventDefault();
				handleSwipe(direction);
			}
		};

		window.addEventListener("wheel", handleWheel, { passive: false });

		return () => {
			window.removeEventListener("wheel", handleWheel);
		};
	}, [handleSwipe, isAnimating]);
};

// Main hook to combine all navigation methods
export const useGalleryNavigation = () => {
	useKeyboardNavigation();
	useWheelNavigation();
};
