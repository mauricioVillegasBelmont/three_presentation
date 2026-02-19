import React, { useEffect, Children } from "react";
import {
	useGalleryNavigation,
	useSwipe,
} from "gallery/hooks/navigationHooks";
import { GalleryProvider } from "gallery/context/provider";
import { useGallery } from "gallery/context/context";
import { NavButton } from "gallery/components/nav/navButton";
import { Tooltip as GalleryTooltip } from "gallery/components/tooltip/tooltip";
import "gallery/components/style.css";

interface GalleryComponentProps {
	children: React.ReactNode;
	animationDuration?: number;
}

const GalleryContent: React.FC<{ children: React.ReactNode }> = ({
	children,
}) => {
	const {
		state: {
			currentSection,
		},
		goToSection,
	} = useGallery();

	useGalleryNavigation(); // Enable keyboard and wheel navigation
	const { touchStart, touchEnd } = useSwipe(); // Enable touch/swipe navigation

	// Setup global event listeners
	useEffect(() => {
		const handleTouchStart = (e: TouchEvent) => {
			if (e.touches && e.touches.length > 0) {
				const touch = e.touches[0];
				touchStart(touch.clientX, touch.clientY);
			}
		};

		const handleTouchEnd = (e: TouchEvent) => {
			if (e.changedTouches && e.changedTouches.length > 0) {
				const touch = e.changedTouches[0];
				touchEnd(touch.clientX, touch.clientY);
			}
		};

		const handleMouseDown = (e: MouseEvent) => {
			touchStart(e.clientX, e.clientY);
		};

		const handleMouseUp = (e: MouseEvent) => {
			touchEnd(e.clientX, e.clientY);
		};

		// Add event listeners
		window.addEventListener("touchstart", handleTouchStart, { passive: false });
		window.addEventListener("touchend", handleTouchEnd);
		window.addEventListener("mousedown", handleMouseDown);
		window.addEventListener("mouseup", handleMouseUp);

		// Cleanup event listeners
		return () => {
			window.removeEventListener("touchstart", handleTouchStart);
			window.removeEventListener("touchend", handleTouchEnd);
			window.removeEventListener("mousedown", handleMouseDown);
			window.removeEventListener("mouseup", handleMouseUp);
		};
	}, [touchStart, touchEnd]);

	const sectionNavHandler = (val: number) => {
		goToSection(val);
	};

	return (
		<div className="wholepage">
			<div
				className="wholepage__wrapper"
				style={
					{
						["--tw-translate-y" as string]: `calc(-100vh * ${
							currentSection || 0
						} )`,
					} as React.CSSProperties
				}>
				{children}
			</div>
			<div className="nav__sections">
				{Children.map(children, (child, i) => {
					if (React.isValidElement(child)) {
						const childProps = child.props as { title?: string };
						return (
							<GalleryTooltip
								key={i}
								message={childProps.title || `Section ${i + 1}`}
								className="dark"
								placement="right"
								style={{
									width: "max-content",
									maxWidth: "50vw",
								}}>
								<NavButton
									key={i}
									onClick={() => sectionNavHandler(i)}
									disabled={(currentSection || 0) === i}>
									{i + 1}
								</NavButton>
							</GalleryTooltip>
						);
					}
					return null;
				}
				)}
			</div>
		</div>
	);
};

export const Gallery: React.FC<GalleryComponentProps> = ({
	children,
	animationDuration = 500,
}) => {
	return (
		<GalleryProvider animationDuration={animationDuration}>
			<GalleryContent>{children}</GalleryContent>
		</GalleryProvider>
	);
};
